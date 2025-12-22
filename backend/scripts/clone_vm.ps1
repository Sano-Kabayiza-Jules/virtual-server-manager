# clone_vm.ps1
# Arguments: source_vm target_vm

param(
    [string]$sourceVM,
    [string]$targetVM
)

Write-Host "Cloning VM from $sourceVM to $targetVM"

# First check if source exists
VBoxManage.exe showvminfo $sourceVM 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Source VM $sourceVM not found"
    exit 1
}

# Clone the VM
VBoxManage.exe clonevm $sourceVM --name $targetVM --register --mode all

Write-Host "VM cloned successfully: $targetVM"