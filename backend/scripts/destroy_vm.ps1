param([string]$name)
VBoxManage.exe controlvm $name poweroff 2>$null
VBoxManage.exe unregistervm $name --delete
