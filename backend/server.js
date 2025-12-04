// server.js
const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db');
const path = require('path');
const os = require('os');
const { vboxManage, runCommand } = require('./utils/vbox');
const { spawn } = require('child_process');
const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(require('cors')());

// Serve frontend static
app.use('/', express.static(path.join(__dirname, '..', 'frontend', 'public')));

/**
 * Helpers
 */
async function createVMUsingVBox(params) {
  // params: { name, os, cpu, ram_mb, storage_mb, iso_path }
  // We'll create VM, create disk, attach storage and attach iso, then create VM settings.
  const name = params.name;
  const iso = params.iso_path;
  const osType = (params.os === 'Ubuntu') ? 'Ubuntu_64' : (params.os === 'Debian') ? 'Debian_64' : (params.os === 'CentOS') ? 'RedHat_64' : 'Other';
  const ram = String(params.ram_mb);
  const cpu = String(params.cpu);
  const storageMb = params.storage_mb;
  const diskPath = path.join(path.dirname(iso), name + '.vdi');

  // Sequence of VBoxManage commands
  // 1. createvm --name name --ostype osType --register
  // 2. modifyvm --memory ram --cpus cpu --nic1 nat
  // 3. createhd --filename diskPath --size storageMb
  // 4. storagectl name SATA --add sata --controller IntelAhci
  // 5. storageattach --storagectl SATA --port 0 --device 0 --type hdd --medium diskPath
  // 6. storageattach --storagectl IDE --port 0 --device 0 --type dvddrive --medium iso
  // Return VM UUID from 'showvminfo --machinereadable'

  try {
    await vboxManage(['createvm', '--name', name, '--ostype', osType, '--register']);
    await vboxManage(['modifyvm', name, '--memory', ram, '--cpus', cpu, '--nic1', 'nat']);
    await vboxManage(['createhd', '--filename', diskPath, '--size', String(Math.max(1024, storageMb))]); // size MB
    await vboxManage(['storagectl', name, '--name', 'SATA', '--add', 'sata', '--controller', 'IntelAhci']);
    await vboxManage(['storageattach', name, '--storagectl', 'SATA', '--port', '0', '--device', '0', '--type', 'hdd', '--medium', diskPath]);
    // Attach ISO to IDE controller; create IDE controller first:
    await vboxManage(['storagectl', name, '--name', 'IDE', '--add', 'ide', '--controller', 'PIIX4']);
    await vboxManage(['storageattach', name, '--storagectl', 'IDE', '--port', '0', '--device', '0', '--type', 'dvddrive', '--medium', iso]);

    const info = await vboxManage(['showvminfo', name, '--machinereadable']);
    const uuidMatch = info.stdout.match(/UUID="([^"]+)"/);
    const uuid = uuidMatch ? uuidMatch[1] : null;
    return { uuid, diskPath };
  } catch (e) {
    throw e;
  }
}

/**
 * API endpoints
 */

// Get all VMs from DB
app.get('/api/vms', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM instances ORDER BY created_at DESC');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.toString() }); }
});

// Create VM (save record and call VBox)
app.post('/api/vms', async (req, res) => {
  const { name, os_type, cpu, ram_mb, storage_mb, iso_path, services, users } = req.body;
  try {
    // Save basic record first (status will be 'creating')
    const insertRes = await db.query(
      `INSERT INTO instances(name, os_type, cpu, ram_mb, storage_mb, iso_path, status) 
       VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [name, os_type, cpu, ram_mb, storage_mb, iso_path, 'creating']
    );
    const vm = insertRes.rows[0];

    // actually create VM with VBoxManage
    const { uuid } = await createVMUsingVBox({ name, os: os_type, cpu, ram_mb, storage_mb, iso_path });

    // update DB with UUID and status stopped
    await db.query('UPDATE instances SET uuid=$1, status=$2 WHERE id=$3', [uuid, 'stopped', vm.id]);

    // insert requested services as not installed
    if (Array.isArray(services)) {
      for (const s of services) {
        await db.query('INSERT INTO services(vm_id, service_name, status) VALUES($1,$2,$3)', [vm.id, s, 'not-installed']);
      }
    }
    // insert users
    if (Array.isArray(users)) {
      for (const u of users) {
        await db.query('INSERT INTO vm_users(vm_id, username, sudo) VALUES($1,$2,$3)', [vm.id, u.username, !!u.sudo]);
      }
    }

    const updated = (await db.query('SELECT * FROM instances WHERE id=$1', [vm.id])).rows[0];
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.stderr || err.toString() });
  }
});

// Start VM
app.post('/api/vms/:id/start', async (req, res) => {
  const id = req.params.id;
  try {
    const row = (await db.query('SELECT * FROM instances WHERE id=$1', [id])).rows[0];
    if (!row) return res.status(404).json({ error: 'Not found' });
    await vboxManage(['startvm', row.name, '--type', 'gui']); // --type headless or gui
    await db.query('UPDATE instances SET status=$1 WHERE id=$2', ['running', id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.stderr || err.toString() }); }
});

// Stop VM (acpi power button)
app.post('/api/vms/:id/stop', async (req, res) => {
  const id = req.params.id;
  try {
    const row = (await db.query('SELECT * FROM instances WHERE id=$1', [id])).rows[0];
    if (!row) return res.status(404).json({ error: 'Not found' });
    await vboxManage(['controlvm', row.name, 'acpipowerbutton']); // graceful
    await db.query('UPDATE instances SET status=$1 WHERE id=$2', ['stopped', id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.stderr || err.toString() }); }
});

// Delete VM
app.delete('/api/vms/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const row = (await db.query('SELECT * FROM instances WHERE id=$1', [id])).rows[0];
    if (!row) return res.status(404).json({ error: 'Not found' });

    // Unregister and delete
    await vboxManage(['unregistervm', row.name, '--delete']);
    await db.query('DELETE FROM instances WHERE id=$1', [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.stderr || err.toString() });
  }
});

// Get VM details (services and users)
app.get('/api/vms/:id', async (req,res) => {
  const id = req.params.id;
  try {
    const vm = (await db.query('SELECT * FROM instances WHERE id=$1', [id])).rows[0];
    if (!vm) return res.status(404).json({ error: 'Not found' });
    const services = (await db.query('SELECT * FROM services WHERE vm_id=$1', [id])).rows;
    const users = (await db.query('SELECT * FROM vm_users WHERE vm_id=$1', [id])).rows;
    res.json({ vm, services, users });
  } catch (err) { res.status(500).json({ error: err.toString() }); }
});

// Install service (simulate or run remote commands)
// For simplicity this marks 'installed' in DB; for real install, use SSH into VM after it's up
app.post('/api/vms/:id/install-service', async (req, res) => {
  const id = req.params.id;
  const { service } = req.body;
  try {
    // placeholder: mark installed
    await db.query('UPDATE services SET status=$1, installed_at=now() WHERE vm_id=$2 AND service_name=$3', ['installed', id, service]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.toString() }); }
});

// Create user (simulate)
app.post('/api/vms/:id/create-user', async (req, res) => {
  const id = req.params.id;
  const { username, sudo } = req.body;
  try {
    await db.query('INSERT INTO vm_users(vm_id, username, sudo) VALUES($1,$2,$3)', [id, username, !!sudo]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.toString() }); }
});


app.listen(PORT, () => console.log('Server running on port', PORT));
