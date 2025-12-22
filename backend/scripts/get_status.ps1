param([string]$vmName)

# Get VM status
$output = VBoxManage.exe showvminfo $vmName --machinereadable 2>$null
if ($output -match 'running') {
    Write-Host "running"
} else {
    Write-Host "stopped"
}