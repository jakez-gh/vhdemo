#!/usr/bin/env bash
# Is what runs on this port newer than its files? bash scripts/is_current.sh 8787 server
# A program keeps using the code and data it started with, so after a change it needs a restart.
cd "$(dirname "$0")/.."
started="$(curl -s -m 3 -D - -o /dev/null "http://localhost:$1/" | tr -d '\r' | sed -n 's/^x-started: //ip')"
[ -n "$started" ] && [ -z "$(find "${@:2}" -type f -newermt "$started")" ]
