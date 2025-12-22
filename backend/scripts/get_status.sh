#!/bin/bash
# get_status.sh
# Arguments: vm_name

VM="$1"

# Get VM status
if VBoxManage showvminfo "$VM" --machinereadable 2>/dev/null | grep -q "running"; then
    echo "running"
else
    echo "stopped"
fi