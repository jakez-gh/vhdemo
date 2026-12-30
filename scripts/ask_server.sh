#!/usr/bin/env bash
# Ask the running server for a household by name, without Claude: bash scripts/ask_server.sh Tamura
curl -s http://localhost:8787/fernhollow/mcp -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"find_household\",\"arguments\":{\"name\":\"$1\"}}}"
echo
