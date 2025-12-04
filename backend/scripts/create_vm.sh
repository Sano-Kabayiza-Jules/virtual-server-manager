#!/usr/bin/env bash
# create_vm.sh name os cpu ram_mb storage_mb iso_path
NAME="$1"
OS="$2"
CPU="$3"
RAM="$4"
STORAGE_MB="$5"
ISO_PATH="$6"

disk="$ISO_PATH/../${NAME}.vdi"
VBoxManage createvm --name "$NAME" --ostype "$OS" --register
VBoxManage modifyvm "$NAME" --memory "$RAM" --cpus "$CPU" --nic1 nat
VBoxManage createhd --filename "$disk" --size "$STORAGE_MB"
VBoxManage storagectl "$NAME" --name SATA --add sata --controller IntelAhci
VBoxManage storageattach "$NAME" --storagectl SATA --port 0 --device 0 --type hdd --medium "$disk"
VBoxManage storagectl "$NAME" --name IDE --add ide --controller PIIX4
VBoxManage storageattach "$NAME" --storagectl IDE --port 0 --device 0 --type dvddrive --medium "$ISO_PATH"
VBoxManage showvminfo "$NAME" --machinereadable
