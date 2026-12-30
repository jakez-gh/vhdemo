#!/usr/bin/env bash
# Copy the tested skill and its stop check into each firm's plugin: bash scripts/build_plugin.sh
# With --check, only confirm that every copy matches.
set -euo pipefail
cd "$(dirname "$0")/.."
for plugin in plugins/meeting-prep-*; do
  for part in skills hooks; do
    if [ "${1:-}" != "--check" ]; then
      mkdir -p "$plugin/$part"
      cp -r "plugin-src/$part/." "$plugin/$part/"
    fi
    diff -r "plugin-src/$part" "$plugin/$part"
  done
  echo "$(basename "$plugin") has the current skill and stop check."
done
