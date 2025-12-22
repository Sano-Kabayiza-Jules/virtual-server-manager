param(
  [string]$name,
  [string]$os,
  [int]$cpu,
  [int]$ram,
  [int]$storage_mb,
  [string]$iso_path
)

Write-Host "Creating VM: $name with OS: $os, CPU: $cpu, RAM: ${ram}MB, Storage: ${storage_mb}MB"
Write-Host "ISO Path: $iso_path"

$vmsDir = "D:\VirtualBoxVMs"
$disk = "$vmsDir\$name\$name.vdi"

# Create directory if it doesn't exist
New-Item -ItemType Directory -Force -Path "$vmsDir\$name"

Write-Host "Creating VM..."
VBoxManage.exe createvm --name $name --ostype $os --register --basefolder $vmsDir

Write-Host "Configuring VM..."
VBoxManage.exe modifyvm $name --memory $ram --cpus $cpu --nic1 nat --audio none --usb off

Write-Host "Creating virtual disk..."
VBoxManage.exe createhd --filename $disk --size $storage_mb --format VDI

Write-Host "Attaching storage controllers..."
VBoxManage.exe storagectl $name --name "SATA Controller" --add sata --controller IntelAhci --bootable on
VBoxManage.exe storageattach $name --storagectl "SATA Controller" --port 0 --device 0 --type hdd --medium $disk

VBoxManage.exe storagectl $name --name "IDE Controller" --add ide --controller PIIX4
VBoxManage.exe storageattach $name --storagectl "IDE Controller" --port 0 --device 0 --type dvddrive --medium $iso_path

Write-Host "VM created successfully!"
VBoxManage.exe showvminfo $name --machinereadable