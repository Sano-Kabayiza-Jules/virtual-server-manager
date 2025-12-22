param([string]$name)

Write-Host "Destroying VM: $name"

# Power off if running
VBoxManage.exe controlvm $name poweroff 2>$null

# Unregister and delete
VBoxManage.exe unregistervm $name --delete 2>$null

# Remove disk files
$diskPath = "D:\VirtualBoxVMs\$name"
if (Test-Path $diskPath) {
    Write-Host "Removing disk files from: $diskPath"
    Remove-Item -Recurse -Force $diskPath
}

Write-Host "VM $name destroyed"