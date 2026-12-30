#!/usr/bin/env bash
# Build each firm's plugin from plugin-src: bash scripts/build_plugin.sh
# With --check, only confirm that every plugin matches its source.
# With --to FOLDER PLUGIN TOOLS, build one copy somewhere else (the evals use this).
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# An agent's tool list has to use the installed plugin's own tool names, so those are filled in here.
build() { # folder, plugin name, tool prefix
  mkdir -p "$1"
  cp -r plugin-src/skills plugin-src/hooks plugin-src/agents "$1/"
  sed -i -e "s/{{PLUGIN}}/$2/g" -e "s/{{TOOLS}}/$3/g" "$1"/agents/*.md "$1/skills/prep-week/SKILL.md"
}

if [ "${1:-}" = "--to" ]; then
  build "$2" "$3" "$4"
  exit
fi
for plugin in plugins/meeting-prep-*; do
  name="$(basename "$plugin")"
  build "$work/$name" "$name" "mcp__plugin_${name}_client-records"
  for part in skills hooks agents; do
    if [ "${1:-}" != "--check" ]; then
      mkdir -p "$plugin/$part"
      cp -r "$work/$name/$part/." "$plugin/$part/"
    fi
    diff -r "$work/$name/$part" "$plugin/$part"
  done
  echo "$name matches its source."
done
