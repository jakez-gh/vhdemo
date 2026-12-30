#!/usr/bin/env bash
# Copy the tested skill into each firm's plugin: bash scripts/build_plugin.sh
# With --check, only confirm that every copy matches.
set -euo pipefail
cd "$(dirname "$0")/.."
from=plugin-src/skills
for plugin in plugins/meeting-prep-*; do
  if [ "${1:-}" != "--check" ]; then
    mkdir -p "$plugin/skills"
    cp -r "$from/." "$plugin/skills/"
  fi
  diff -r "$from" "$plugin/skills" && echo "$(basename "$plugin") has the current skill."
done
