#!/bin/bash
# stop_vm.sh
# Arguments: vm_name

VM="$1"

echo "Stopping VM: $VM"

# Check if VM exists
VBoxManage showvminfo "$VM" >/dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "Error: VM $VM not found"
    exit 1
fi

# Try to save state first (graceful shutdown)
VBoxManage controlvm "$VM" savestate 2>/dev/null

# If that fails, power off
if [ $? -ne 0 ]; then
    VBoxManage controlvm "$VM" poweroff 2>/dev/null
fi

echo "VM $VM stopped"