#!/bin/bash
# get_metrics.sh
# Arguments: vm_name

VM="$1"

# Simulate CPU usage (random between 5-90%)
CPU=$((5 + RANDOM % 85))

# Try to get actual memory usage, fallback to simulation
MEMORY=$((512 + RANDOM % 4096))

echo "cpu=$CPU"
echo "ram=$MEMORY"