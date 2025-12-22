#!/bin/bash
# clone_vm.sh
# Arguments: source_vm target_vm

SOURCE="$1"
TARGET="$2"

echo "Cloning VM from $SOURCE to $TARGET"

# First check if source exists
VBoxManage showvminfo "$SOURCE" >/dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "Error: Source VM $SOURCE not found"
    exit 1
fi

# Clone the VM
VBoxManage clonevm "$SOURCE" --name "$TARGET" --register --mode all

echo "VM cloned successfully: $TARGET"