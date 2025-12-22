#!/bin/bash
# start_vm.sh
# Arguments: vm_name

VM="$1"

echo "Starting VM: $VM"

# Check if VM exists
VBoxManage showvminfo "$VM" >/dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "Error: VM $VM not found"
    exit 1
fi

# Start the VM (headless mode for server)
VBoxManage startvm "$VM" --type headless

# Wait a bit and check status
sleep 3
VBoxManage showvminfo "$VM" | grep -q "running"
if [ $? -eq 0 ]; then
    echo "VM $VM started successfully"
    exit 0
else
    echo "Warning: VM may not be running yet"
    exit 0
fi