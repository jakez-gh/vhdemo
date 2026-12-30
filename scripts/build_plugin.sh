#!/usr/bin/env bash
# Copy the tested skill into the installable plugin: bash scripts/build_plugin.sh
# With --check, only confirm that the two copies match.
set -euo pipefail
cd "$(dirname "$0")/.."
from=plugin-src/skills to=plugins/meeting-prep-fernhollow/skills
if [ "${1:-}" != "--check" ]; then
  mkdir -p "$to"
  cp -r "$from/." "$to/"
fi
diff -r "$from" "$to" && echo "The plugin has the current skill."
