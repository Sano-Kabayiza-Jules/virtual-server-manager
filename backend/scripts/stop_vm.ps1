param([string]$vmName)

Write-Host "Stopping VM: $vmName"

# Check if VM exists
VBoxManage.exe showvminfo $vmName 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: VM $vmName not found"
    exit 1
}

# Try to save state first (graceful shutdown)
VBoxManage.exe controlvm $vmName savestate 2>$null

# If that fails, power off
if ($LASTEXITCODE -ne 0) {
    VBoxManage.exe controlvm $vmName poweroff 2>$null
}

Write-Host "VM $vmName stopped"