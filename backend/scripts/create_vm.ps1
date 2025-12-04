param(
  [string]$name,
  [string]$os,
  [int]$cpu,
  [int]$ram,
  [int]$storage_mb,
  [string]$iso_path
)

$disk = Join-Path -Path (Split-Path $iso_path -Parent) -ChildPath "$name.vdi"
VBoxManage.exe createvm --name $name --ostype $os --register
VBoxManage.exe modifyvm $name --memory $ram --cpus $cpu --nic1 nat
VBoxManage.exe createhd --filename $disk --size $storage_mb
VBoxManage.exe storagectl $name --name SATA --add sata --controller IntelAhci
VBoxManage.exe storageattach $name --storagectl SATA --port 0 --device 0 --type hdd --medium $disk
VBoxManage.exe storagectl $name --name IDE --add ide --controller PIIX4
VBoxManage.exe storageattach $name --storagectl IDE --port 0 --device 0 --type dvddrive --medium $iso_path
VBoxManage.exe showvminfo $name --machinereadable
