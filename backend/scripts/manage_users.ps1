param(
  [string]$Username,
  [string]$Password = "123"  # Default password is 123
)

Write-Host "Creating user $Username with password: $Password"
Write-Host "Simulating: useradd -m $Username"
Write-Host "Simulating: Setting password to 123"
Write-Host "Simulating: Adding to sudo group"

exit 0