#!/usr/bin/env bash
# Opens Claude with one firm's plugin: bash scripts/demo.sh fernhollow   (or larkmoor)
# Nothing else is loaded: no personal settings, no other connectors, no permission prompts for the read-only tools.
# Start the server first, in another terminal: node server/local.mjs
set -euo pipefail
firm="${1:-}"
repo="$(cd "$(dirname "$0")/.." && pwd)"
plugin="$repo/plugins/meeting-prep-$firm"
if [ -z "$firm" ] || [ ! -d "$plugin" ]; then
  echo "Name a firm: bash scripts/demo.sh fernhollow, or bash scripts/demo.sh larkmoor" >&2
  exit 1
fi
shift
status="$(curl -s -m 3 -o /dev/null -w '%{http_code}' "http://localhost:8787/$firm/mcp" || true)"
if [ "$status" != 405 ]; then # 405 is the healthy answer: the address exists and only accepts POST.
  echo "The server isn't ready for $firm. Start or restart it in another terminal: node server/local.mjs" >&2
  exit 1
fi
export ENABLE_CLAUDEAI_MCP_SERVERS=false
export CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1 # The lead agent waits for the others, so the plan arrives in one reply.
cd "$repo"
exec claude --model sonnet --setting-sources "" --plugin-dir "$plugin" \
  --allowedTools="Skill,mcp__plugin_meeting-prep-${firm}_client-records" "$@"
