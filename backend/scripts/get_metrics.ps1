param([string]$vmName)

# Simulate metrics
$random = Get-Random -Minimum 5 -Maximum 90
$cpu = $random

$randomMem = Get-Random -Minimum 512 -Maximum 4096
$ram = $randomMem

Write-Host "cpu=$cpu"
Write-Host "ram=$ram"