#!/usr/bin/env bash
# create_vm.sh name os cpu ram_mb storage_mb iso_path
NAME="$1"
OS="$2"
CPU="$3"
RAM="$4"
STORAGE_MB="$5"
ISO_PATH="$6"

echo "Creating VM: $NAME with OS: $OS, CPU: $CPU, RAM: ${RAM}MB, Storage: ${STORAGE_MB}MB"
echo "ISO Path: $ISO_PATH"

# Create disk path in VirtualBox VMs directory
DISK_PATH="${HOME}/VirtualBox VMs/${NAME}/${NAME}.vdi"
mkdir -p "${HOME}/VirtualBox VMs/${NAME}"

echo "Creating VM..."
VBoxManage createvm --name "$NAME" --ostype "$OS" --register --basefolder "${HOME}/VirtualBox VMs"

echo "Configuring VM..."
VBoxManage modifyvm "$NAME" --memory "$RAM" --cpus "$CPU" --nic1 nat --audio none --usb off

echo "Creating virtual disk..."
VBoxManage createhd --filename "$DISK_PATH" --size "$STORAGE_MB" --format VDI

echo "Attaching storage controllers..."
VBoxManage storagectl "$NAME" --name "SATA Controller" --add sata --controller IntelAhci --bootable on
VBoxManage storageattach "$NAME" --storagectl "SATA Controller" --port 0 --device 0 --type hdd --medium "$DISK_PATH"

VBoxManage storagectl "$NAME" --name "IDE Controller" --add ide --controller PIIX4
VBoxManage storageattach "$NAME" --storagectl "IDE Controller" --port 0 --device 0 --type dvddrive --medium "$ISO_PATH"

echo "VM created successfully!"
VBoxManage showvminfo "$NAME" --machinereadable