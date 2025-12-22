#!/bin/bash
# install_service.sh - Actually installs services on running VMs
# Arguments: vm_name service_name

VM_NAME="$1"
SERVICE="$2"

echo "[INFO] Installing $SERVICE on $VM_NAME"

# Function to check if VM is running
is_vm_running() {
    VBoxManage showvminfo "$1" --machinereadable | grep -q 'VMState="running"'
    return $?
}

# Function to execute command in VM (requires Guest Additions)
execute_in_vm() {
    local cmd="$1"
    VBoxManage guestcontrol "$VM_NAME" run --exe "/bin/bash" --username root --password 123 --wait-stdout -- -c "$cmd"
}

# Check if VM is running
if ! is_vm_running "$VM_NAME"; then
    echo "[ERROR] VM $VM_NAME is not running. Start the VM first."
    exit 1
fi

# Install based on service
case $SERVICE in
    nginx)
        echo "[INFO] Installing Nginx..."
        execute_in_vm "apt-get update && apt-get install -y nginx"
        execute_in_vm "systemctl enable nginx && systemctl start nginx"
        echo "[SUCCESS] Nginx installed and started"
        ;;
    docker)
        echo "[INFO] Installing Docker..."
        execute_in_vm "apt-get update"
        execute_in_vm "apt-get install -y ca-certificates curl gnupg lsb-release"
        execute_in_vm "mkdir -p /etc/apt/keyrings"
        execute_in_vm "curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg"
        execute_in_vm "echo \"deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable\" | tee /etc/apt/sources.list.d/docker.list > /dev/null"
        execute_in_vm "apt-get update"
        execute_in_vm "apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin"
        execute_in_vm "systemctl enable docker && systemctl start docker"
        echo "[SUCCESS] Docker installed and started"
        ;;
    mysql)
        echo "[INFO] Installing MySQL..."
        execute_in_vm "apt-get update"
        execute_in_vm "apt-get install -y mysql-server"
        execute_in_vm "systemctl enable mysql && systemctl start mysql"
        echo "[SUCCESS] MySQL installed and started"
        ;;
    *)
        echo "[ERROR] Unknown service: $SERVICE"
        exit 1
        ;;
esac

exit 0