#!/usr/bin/env bash
NAME="$1"

echo "Destroying VM: $NAME"

# Power off if running
VBoxManage controlvm "$NAME" poweroff 2>/dev/null || true

# Unregister and delete
VBoxManage unregistervm "$NAME" --delete 2>/dev/null || true

# Remove disk files
DISK_PATH="${HOME}/VirtualBox VMs/${NAME}"
if [ -d "$DISK_PATH" ]; then
    echo "Removing disk files from: $DISK_PATH"
    rm -rf "$DISK_PATH"
fi

echo "VM $NAME destroyed"