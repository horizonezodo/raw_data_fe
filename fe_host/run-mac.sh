#!/bin/bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if command -v tput >/dev/null 2>&1; then
  COLOR=$(tput setaf 10)
  RESET=$(tput sgr0)
else
  COLOR=""
  RESET=""
fi

clear
printf "%b" "${COLOR}"
cat <<'EOF'
 ███████╗██████╗  █████╗ ███████╗
 ██╔════╝██╔══██╗██╔══██╗██╔════╝
 █████╗  ██████╔╝███████║███████╗
 ██╔══╝  ██╔═══╝ ██╔══██║╚════██║
 ███████╗██║     ██║  ██║███████║
 ╚══════╝╚═╝     ╚═╝  ╚═╝╚══════╝
EOF
printf "%b\n" "${RESET}"

cat <<'EOF'
🚀 Welcome to EPAS Host Application
📌 This is the host app of the EPAS project
👤 Author : Le Cong Hoan
✉  Contact Team: hoanvipboi1@gmail.com
🌍 Running on: http://localhost:4200
EOF

echo
echo "Starting development server..."
npm start

