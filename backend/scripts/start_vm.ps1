param([string]$vmName)

Write-Host "Starting VM: $vmName"

# Check if VM exists
VBoxManage.exe showvminfo $vmName 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: VM $vmName not found"
    exit 1
}

# Start the VM (headless mode for server)
VBoxManage.exe startvm $vmName --type headless

# Wait and check status
Start-Sleep -Seconds 3
VBoxManage.exe showvminfo $vmName | Select-String "running"
if ($?) {
    Write-Host "VM $vmName started successfully"
} else {
    Write-Host "Warning: VM may not be running yet"
}