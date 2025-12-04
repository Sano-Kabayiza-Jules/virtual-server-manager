// vbox.js
const { execFile, exec } = require('child_process');
const path = require('path');

function runCommand(cmd, args = [], opts = {}) {
  return new Promise((resolve, reject) => {
    const child = execFile(cmd, args, opts, (err, stdout, stderr) => {
      if (err) return reject({err, stderr});
      resolve({ stdout, stderr });
    });
  });
}

// On Windows 'VBoxManage' executable name is usually 'VBoxManage.exe' but 'VBoxManage' should work.
function vboxManage(args) {
  return runCommand('VBoxManage', args);
}

module.exports = {
  runCommand,
  vboxManage
};
