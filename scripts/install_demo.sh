#!/usr/bin/env bash
# Shows a real install from GitHub: bash scripts/install_demo.sh fernhollow   (or larkmoor)
# It uses a temporary settings folder, so it changes nothing in your own Claude setup.
set -euo pipefail
firm="${1:-fernhollow}"
export CLAUDE_CONFIG_DIR="$(mktemp -d)"
trap 'rm -rf "$CLAUDE_CONFIG_DIR"' EXIT
run() { echo; echo "\$ $*"; "$@" 2>&1; }
run claude plugin marketplace add jakez-gh/vhdemo
run claude plugin install "meeting-prep-$firm@vhdemo"
run claude plugin details "meeting-prep-$firm@vhdemo"
