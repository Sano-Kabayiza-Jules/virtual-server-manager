// backend/server.js
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const db = require("./db");

const {
  createVM,
  startVM,
  stopVM,
  deleteVM,
  getVMStatus,
  getVMMetrics,
  cloneVM,
  takeSnapshot,
  restoreSnapshot,
  installService,
  createUser,
} = require("./utils/vbox");

const app = express();
const PORT = 3000;

// Configure CORS properly
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));

// Parse JSON bodies
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, "..", "frontend", "public")));

/**
 * Helper: log activity (BONUS FEATURE +1)
 */
async function logActivity(vmName, action) {
  try {
    await db.query(
      "INSERT INTO activity_log(vm_name, action) VALUES ($1,$2)",
      [vmName, action]
    );
  } catch (error) {
    console.error("Error logging activity:", error);
  }
}

/**
 * GET ALL VMS
 */
app.get("/api/vms", async (req, res) => {
  try {
    const r = await db.query("SELECT * FROM instances ORDER BY created_at DESC");
    res.json(r.rows);
  } catch (e) {
    console.error("Error fetching VMs:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * GET SINGLE VM
 */
app.get("/api/vms/:id", async (req, res) => {
  try {
    const vm = await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id]);
    const services = await db.query("SELECT * FROM services WHERE vm_id=$1", [req.params.id]);
    const users = await db.query("SELECT * FROM vm_users WHERE vm_id=$1", [req.params.id]);
    
    if (vm.rows.length === 0) {
      return res.status(404).json({ error: "VM not found" });
    }
    
    res.json({
      vm: vm.rows[0],
      services: services.rows,
      users: users.rows
    });
  } catch (e) {
    console.error("Error fetching VM details:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * CREATE VM
 */
app.post("/api/vms", async (req, res) => {
  console.log("Received create VM request:", req.body);
  
  const {
    name,
    os_type,
    cpu,
    ram_mb,
    storage_mb,
    iso_path,
    services = [],
    users = [],
  } = req.body;

  // Validation
  if (!name || !os_type || !cpu || !ram_mb || !storage_mb || !iso_path) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    // Insert into database first
    const insert = await db.query(
      `INSERT INTO instances(name, os_type, cpu, ram_mb, storage_mb, iso_path, status)
       VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [name, os_type, cpu, ram_mb, storage_mb, iso_path, "creating"]
    );

    const newVM = insert.rows[0];
    
    // Call VirtualBox function to create VM
    await createVM({
      name,
      osType: os_type === "Ubuntu" ? "Ubuntu_64" : "Debian_64",
      memory: ram_mb,
      cpus: cpu,
      diskPath: `D:/VirtualBoxVMs/${name}.vdi`,
      diskSize: storage_mb,
      isoPath: iso_path,
    });

    // Update status to stopped (default after creation)
    await db.query(
      "UPDATE instances SET status=$1 WHERE id=$2",
      ["stopped", newVM.id]
    );

    await logActivity(name, "VM Created");

    // Insert services
    if (Array.isArray(services) && services.length > 0) {
      for (const s of services) {
        await db.query(
          "INSERT INTO services(vm_id, service_name, status) VALUES($1,$2,$3)",
          [newVM.id, s, "not-installed"]
        );
      }
    }

    // Insert users
    if (Array.isArray(users) && users.length > 0) {
      for (const u of users) {
        await db.query(
          "INSERT INTO vm_users(vm_id, username, sudo) VALUES($1,$2,$3)",
          [newVM.id, u.username, !!u.sudo]
        );
      }
    }

    res.json({ 
      ok: true, 
      message: "VM created successfully",
      vm: newVM 
    });
  } catch (e) {
    console.error("Error creating VM:", e);
    res.status(500).json({ 
      error: e.message || e.toString(),
      details: e.stderr || "No additional details"
    });
  }
});

/**
 * START VM
 */
app.post("/api/vms/:id/start", async (req, res) => {
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    await startVM(vm.name);
    await db.query(
      "UPDATE instances SET status=$1 WHERE id=$2",
      ["running", vm.id]
    );

    await logActivity(vm.name, "VM Started");
    res.json({ ok: true, message: "VM started successfully" });
  } catch (e) {
    console.error("Error starting VM:", e);
    res.status(500).json({ error: e.stderr || e.toString() });
  }
});

/**
 * STOP VM
 */
app.post("/api/vms/:id/stop", async (req, res) => {
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    await stopVM(vm.name);
    await db.query(
      "UPDATE instances SET status=$1 WHERE id=$2",
      ["stopped", vm.id]
    );

    await logActivity(vm.name, "VM Stopped");
    res.json({ ok: true, message: "VM stopped successfully" });
  } catch (e) {
    console.error("Error stopping VM:", e);
    res.status(500).json({ error: e.stderr || e.toString() });
  }
});

/**
 * DELETE VM
 */
app.delete("/api/vms/:id", async (req, res) => {
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    await deleteVM(vm.name);
    await db.query("DELETE FROM instances WHERE id=$1", [vm.id]);

    await logActivity(vm.name, "VM Deleted");
    res.json({ ok: true, message: "VM deleted successfully" });
  } catch (e) {
    console.error("Error deleting VM:", e);
    res.status(500).json({ error: e.stderr || e.toString() });
  }
});

/**
 * VM STATUS (REAL STATUS)
 */
app.get("/api/vms/:id/status", async (req, res) => {
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    const status = await getVMStatus(vm.name);
    res.json({ status });
  } catch (e) {
    console.error("Error getting VM status:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * REAL-TIME CPU / RAM (+1 BONUS)
 */
app.get("/api/vms/:id/metrics", async (req, res) => {
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    const metrics = await getVMMetrics(vm.name);
    res.json(metrics || { cpu: 0, ram: 0 });
  } catch (e) {
    console.error("Error getting VM metrics:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * CLONE VM (+1 BONUS)
 */
app.post("/api/vms/:id/clone", async (req, res) => {
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    const cloneName = `${vm.name}_clone_${Date.now()}`;
    await cloneVM(vm.name, cloneName);
    await logActivity(vm.name, "VM Cloned");

    res.json({ ok: true, cloneName, message: "VM cloned successfully" });
  } catch (e) {
    console.error("Error cloning VM:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * SNAPSHOTS (+1 BONUS)
 */
app.post("/api/vms/:id/snapshot", async (req, res) => {
  const { snapshotName = `snapshot_${Date.now()}` } = req.body;
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    await takeSnapshot(vm.name, snapshotName);
    await logActivity(vm.name, "Snapshot Taken");

    res.json({ ok: true, snapshotName, message: "Snapshot created successfully" });
  } catch (e) {
    console.error("Error creating snapshot:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * INSTALL SERVICE (SIMULATED DEPLOYMENT +1)
 */
app.post("/api/vms/:id/install-service", async (req, res) => {
  const { service } = req.body;
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    if (!service) {
      return res.status(400).json({ error: "Service name required" });
    }

    await installService(vm.name, service);
    await db.query(
      "UPDATE services SET status='installed' WHERE vm_id=$1 AND service_name=$2",
      [vm.id, service]
    );

    await logActivity(vm.name, `Installed ${service}`);
    res.json({ ok: true, message: `Service ${service} installed successfully` });
  } catch (e) {
    console.error("Error installing service:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * CREATE USER (with default password 123)
 */
app.post("/api/vms/:id/create-user", async (req, res) => {
  const { username, sudo = false } = req.body;
  
  if (!username) {
    return res.status(400).json({ error: "Username required" });
  }

  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    // Insert user into database
    await db.query(
      "INSERT INTO vm_users(vm_id, username, sudo, password) VALUES($1,$2,$3,$4)",
      [vm.id, username, sudo, "123"]  // Default password is 123
    );

    // Simulate creating user in VM
    await createUser(username, "123");

    await logActivity(vm.name, `Created user ${username} with password 123`);
    res.json({ 
      ok: true, 
      message: `User ${username} created successfully with password: 123`,
      password: "123"  // Return password for user reference
    });
  } catch (e) {
    console.error("Error creating user:", e);
    res.status(500).json({ error: e.toString() });
  }
});

/**
 * ACTIVITY LOG (+1 BONUS)
 */
app.get("/api/vms/:id/activity", async (req, res) => {
  try {
    const vm = (
      await db.query("SELECT * FROM instances WHERE id=$1", [req.params.id])
    ).rows[0];

    if (!vm) {
      return res.status(404).json({ error: "VM not found" });
    }

    const logs = await db.query(
      "SELECT * FROM activity_log WHERE vm_name=$1 ORDER BY created_at DESC LIMIT 10",
      [vm.name]
    );
    res.json(logs.rows);
  } catch (e) {
    console.error("Error fetching activity logs:", e);
    res.status(500).json({ error: e.toString() });
  }
});

// Handle 404 for API routes
app.use("/api/*", (req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

// Handle all other routes by serving index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "public", "index.html"));
});

app.listen(PORT, () =>
  console.log(`✅ Virtual Server Manager running on http://localhost:${PORT}`)
);