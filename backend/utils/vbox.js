// backend/utils/vbox.js
const { exec, execFile } = require('child_process');
const { promisify } = require('util');
const path = require('path');

const execAsync = promisify(exec);

// Detect OS
const isWindows = process.platform === 'win32';
const scriptsDir = path.join(__dirname, '..', 'scripts');

/**
 * Create a new VM
 */
async function createVM({ name, osType, memory, cpus, diskPath, diskSize, isoPath }) {
  const script = isWindows ? 'create_vm.ps1' : 'create_vm.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows 
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${name}" "${osType}" ${cpus} ${memory} ${diskSize} "${isoPath}"`
    : `bash "${scriptPath}" "${name}" "${osType}" ${cpus} ${memory} ${diskSize} "${isoPath}"`;
  
  console.log(`Executing: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd, { maxBuffer: 10 * 1024 * 1024 });
    console.log(`Create VM output: ${stdout}`);
    if (stderr) console.error(`Create VM stderr: ${stderr}`);
    return { success: true, stdout, stderr };
  } catch (error) {
    console.error(`Error creating VM: ${error.message}`);
    throw error;
  }
}

/**
 * Start VM
 */
async function startVM(vmName) {
  const script = isWindows ? 'start_vm.ps1' : 'start_vm.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}"`
    : `bash "${scriptPath}" "${vmName}"`;
  
  console.log(`Starting VM: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Start VM output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error starting VM: ${error.message}`);
    throw error;
  }
}

/**
 * Stop VM
 */
async function stopVM(vmName) {
  const script = isWindows ? 'stop_vm.ps1' : 'stop_vm.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}"`
    : `bash "${scriptPath}" "${vmName}"`;
  
  console.log(`Stopping VM: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Stop VM output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error stopping VM: ${error.message}`);
    throw error;
  }
}

/**
 * Delete VM
 */
async function deleteVM(vmName) {
  const script = isWindows ? 'destroy_vm.ps1' : 'destroy_vm.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}"`
    : `bash "${scriptPath}" "${vmName}"`;
  
  console.log(`Deleting VM: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Delete VM output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error deleting VM: ${error.message}`);
    throw error;
  }
}

/**
 * Get VM status
 */
async function getVMStatus(vmName) {
  const script = isWindows ? 'get_status.ps1' : 'get_status.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}"`
    : `bash "${scriptPath}" "${vmName}"`;
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    const status = stdout.trim().toLowerCase();
    console.log(`VM ${vmName} status: ${status}`);
    return status;
  } catch (error) {
    console.error(`Error getting VM status: ${error.message}`);
    return 'stopped';
  }
}

/**
 * Get VM metrics
 */
async function getVMMetrics(vmName) {
  const script = isWindows ? 'get_metrics.ps1' : 'get_metrics.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}"`
    : `bash "${scriptPath}" "${vmName}"`;
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    const lines = stdout.split('\n');
    const metrics = {};
    
    lines.forEach(line => {
      const [key, value] = line.split('=');
      if (key && value) {
        metrics[key.trim()] = parseInt(value.trim(), 10) || 0;
      }
    });
    
    return {
      cpu: metrics.cpu || 0,
      ram: metrics.ram || 0
    };
  } catch (error) {
    console.error(`Error getting VM metrics: ${error.message}`);
    return { cpu: 0, ram: 0 };
  }
}

/**
 * Clone VM
 */
async function cloneVM(sourceVM, targetVM) {
  const script = isWindows ? 'clone_vm.ps1' : 'clone_vm.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${sourceVM}" "${targetVM}"`
    : `bash "${scriptPath}" "${sourceVM}" "${targetVM}"`;
  
  console.log(`Cloning VM: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Clone VM output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error cloning VM: ${error.message}`);
    throw error;
  }
}

/**
 * Take snapshot
 */
async function takeSnapshot(vmName, snapshotName) {
  const script = isWindows ? 'snapshot.ps1' : 'snapshot.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}" "${snapshotName}" "take"`
    : `bash "${scriptPath}" "${vmName}" "${snapshotName}" "take"`;
  
  console.log(`Taking snapshot: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Snapshot output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error taking snapshot: ${error.message}`);
    throw error;
  }
}

/**
 * Restore snapshot
 */
async function restoreSnapshot(vmName, snapshotName) {
  const script = isWindows ? 'snapshot.ps1' : 'snapshot.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}" "${snapshotName}" "restore"`
    : `bash "${scriptPath}" "${vmName}" "${snapshotName}" "restore"`;
  
  console.log(`Restoring snapshot: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Restore snapshot output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error restoring snapshot: ${error.message}`);
    throw error;
  }
}

/**
 * Install service (simulated)
 */
async function installService(vmName, service) {
  const script = isWindows ? 'install_service.ps1' : 'install_service.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${vmName}" "${service}"`
    : `bash "${scriptPath}" "${vmName}" "${service}"`;
  
  console.log(`Installing service: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Install service output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error installing service: ${error.message}`);
    throw error;
  }
}

/**
 * Create user (simulated)
 */
async function createUser(username, password = "123") {
  const script = isWindows ? 'manage_users.ps1' : 'manage_users.sh';
  const scriptPath = path.join(scriptsDir, script);
  
  const cmd = isWindows
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}" "${username}" "${password}"`
    : `bash "${scriptPath}" "${username}" "${password}"`;
  
  console.log(`Creating user: ${cmd}`);
  
  try {
    const { stdout, stderr } = await execAsync(cmd);
    console.log(`Create user output: ${stdout}`);
    return { success: true, stdout };
  } catch (error) {
    console.error(`Error creating user: ${error.message}`);
    throw error;
  }
}

module.exports = {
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
};