#!/bin/sh
cd "$(dirname "$0")" || exit 1
sh "Start DAIMS.sh" "$@" || { echo "Setup stopped. Check internet access and the message above. Press Return to close."; read -r answer; exit 1; }
