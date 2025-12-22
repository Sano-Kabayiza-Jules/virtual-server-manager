# snapshot.ps1
# Arguments: vm_name snapshot_name action

param(
    [string]$vmName,
    [string]$snapshotName,
    [string]$action = "take"
)

Write-Host "Snapshot action: $action for VM: $vmName, Snapshot: $snapshotName"

$date = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$description = "Snapshot created $date"

switch ($action.ToLower()) {
    "take" {
        VBoxManage.exe snapshot $vmName take $snapshotName --description $description
        Write-Host "Snapshot $snapshotName created for $vmName"
    }
    "restore" {
        VBoxManage.exe snapshot $vmName restore $snapshotName
        Write-Host "Snapshot $snapshotName restored for $vmName"
    }
    "delete" {
        VBoxManage.exe snapshot $vmName delete $snapshotName
        Write-Host "Snapshot $snapshotName deleted for $vmName"
    }
    default {
        Write-Host "Unknown action: $action. Use 'take', 'restore', or 'delete'"
        exit 1
    }
}