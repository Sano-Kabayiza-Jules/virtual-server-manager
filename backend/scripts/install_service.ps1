# install_service.ps1
param(
  [string]$VmName,
  [string]$Service
)

Write-Host "Installing $Service on $VmName"

# This is a simulation - in production, you'd need Guest Additions
# and proper authentication to actually install services

switch ($Service.ToLower()) {
    "nginx" { 
        Write-Host "Simulating: apt update && apt install -y nginx"
        Write-Host "Simulating: systemctl enable nginx && systemctl start nginx"
    }
    "docker" { 
        Write-Host "Simulating: Installing Docker with all dependencies"
        Write-Host "Simulating: systemctl enable docker && systemctl start docker"
    }
    "mysql" { 
        Write-Host "Simulating: apt update && apt install -y mysql-server"
        Write-Host "Simulating: systemctl enable mysql && systemctl start mysql"
    }
    default { 
        Write-Host "Unknown service: $Service"
        exit 1
    }
}

Write-Host "$Service installation simulated successfully"
exit 0