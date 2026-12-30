#!/usr/bin/env bash
# Run this just before the demo: bash scripts/preflight.sh
# It checks everything the demo needs and says how to fix what isn't ready. It doesn't ask Claude anything.
cd "$(dirname "$0")/.."
failed=0
check() { # what, how to fix it, command
  local what="$1" fix="$2"; shift 2
  if "$@" >/dev/null 2>&1; then echo "ready      $what"; else echo "NOT READY  $what. $fix"; failed=1; fi
}
server_is_current() { bash scripts/is_current.sh 8787 server && bash scripts/ask_server.sh Sousa | grep -q HH-2004; }
view_is_ready() { bash scripts/is_current.sh 8788 scripts/show_agents.mjs && ! curl -s -m 5 http://localhost:8788/run | grep -q '"earlier":false'; }
no_old_sessions() { ! pgrep -af "plugin-dir $PWD/plugins/meeting-prep-" | grep -v -- "demo_settings.json" | grep -q .; }
repo_is_public() { curl -sf -m 5 -o /dev/null https://raw.githubusercontent.com/jakez-gh/vhdemo/main/.claude-plugin/marketplace.json; }
pushed() { git fetch -q && [ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ]; }

check "Claude Code is installed"        "Install it first." claude --version
check "Client records server"           "In terminal 1, stop it with Ctrl+C if it's running, then: node server/local.mjs" server_is_current
check "Live view, waiting for a run"     "In terminal 5, stop it with Ctrl+C if it's running, then: node scripts/show_agents.mjs" view_is_ready
check "No old demo sessions are open"   "Close them, then start terminals 2 and 3 again." no_old_sessions
check "Tests of the rules and checks"   "Run node --test to see what failed." node --test
check "Both plugins match their source" "Run bash scripts/build_plugin.sh" bash scripts/build_plugin.sh --check
check "GitHub is reachable"             "The live install needs it. Without it, skip that step." repo_is_public
check "GitHub has the latest version"   "Commit and push, or the live install shows an older version." pushed
[ "$failed" = 0 ] && echo && echo "Everything is ready."
exit "$failed"
