#!/bin/bash
# snapshot.sh
# Arguments: vm_name snapshot_name action

VM="$1"
SNAP="$2"
ACTION="${3:-take}"

echo "Snapshot action: $ACTION for VM: $VM, Snapshot: $SNAP"

if [ "$ACTION" == "take" ]; then
    VBoxManage snapshot "$VM" take "$SNAP" --description "Snapshot created $(date)"
    echo "Snapshot $SNAP created for $VM"
elif [ "$ACTION" == "restore" ]; then
    VBoxManage snapshot "$VM" restore "$SNAP"
    echo "Snapshot $SNAP restored for $VM"
elif [ "$ACTION" == "delete" ]; then
    VBoxManage snapshot "$VM" delete "$SNAP"
    echo "Snapshot $SNAP deleted for $VM"
else
    echo "Unknown action: $ACTION. Use 'take', 'restore', or 'delete'"
    exit 1
fi