#!/usr/bin/env bash
# Opens Claude with one firm's plugin: bash scripts/demo.sh fernhollow   (or larkmoor)
# Leaves out personal settings, saved notes and other connectors. A hook in demo_settings.json refuses everything except
# skills, agents and the three read-only tools: with files or a shell, Claude could go around the server's rules.
# It's a hook and not --tools, because taking tools away made Claude add an opening sentence more often (evals/RESULTS.md).
# The model is named in full, because "sonnet" can mean an older one in an older Claude Code, and the tests used this one.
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
if ! bash "$repo/scripts/is_current.sh" 8787 server; then
  echo "The server was started before the latest changes. Stop it with Ctrl+C, then start it again: node server/local.mjs" >&2
  exit 1
fi
export ENABLE_CLAUDEAI_MCP_SERVERS=false
export CLAUDE_CODE_DISABLE_AUTO_MEMORY=1
export CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION=false
export CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1 # The lead agent waits for the others, so the plan arrives in one reply.
cd "$repo"
exec claude --model claude-sonnet-5-6 --setting-sources "" --no-chrome --plugin-dir "$plugin" \
  --settings "$repo/scripts/demo_settings.json" --disallowedTools=mcp__claude-artifacts \
  --allowedTools="Skill,mcp__plugin_meeting-prep-${firm}_client-records" "$@"
