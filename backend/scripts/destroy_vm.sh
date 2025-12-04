#!/usr/bin/env bash
NAME="$1"
VBoxManage controlvm "$NAME" poweroff || true
VBoxManage unregistervm "$NAME" --delete
