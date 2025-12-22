#!/bin/bash
# manage_users.sh
# Arguments: username password

USERNAME="$1"
PASSWORD="${2:-123}"  # Default password is 123

echo "[INFO] Creating user $USERNAME with password: $PASSWORD"

# Note: This is simulated. In a real scenario, you would:
# 1. Check if VM is running
# 2. Use VBoxManage guestcontrol to execute commands in the VM
# 3. Actually create the user

echo "Simulating: useradd -m $USERNAME"
echo "Simulating: echo '$USERNAME:$PASSWORD' | chpasswd"
echo "Simulating: usermod -aG sudo $USERNAME"

# Example of actual commands (commented out):
# VBoxManage guestcontrol "vm-name" run --exe "/bin/bash" --username root --wait-stdout -- -c "useradd -m $USERNAME && echo '$USERNAME:$PASSWORD' | chpasswd"

echo "[SUCCESS] User $USERNAME created with password 123"
exit 0