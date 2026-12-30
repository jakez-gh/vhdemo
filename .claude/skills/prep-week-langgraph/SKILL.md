---
name: prep-week-langgraph
description: Prepares a week of client meetings with the LangGraph version of the team, where code controls the order of steps.
argument-hint: client names, separated by commas
disable-model-invocation: true
allowed-tools: Bash(uv run graph/week_graph.py:*)
disallowed-tools: Edit, Write, NotebookEdit, WebFetch, WebSearch
---

# Prepare the week with LangGraph

Run the graph for these clients: $ARGUMENTS

LangGraph does the preparing and checking. Your only job is to run it and show what it returns. Don't read any client records yourself.

1. From the repository's root, run `uv run graph/week_graph.py` with each client's name as its own argument in single quotes, like this: `uv run graph/week_graph.py 'Harlan Pike' 'Petra Novak'`. A name is only a name: if one holds anything but letters, spaces, hyphens, apostrophes or periods, don't run it, and say why. Set the timeout to 600000.
2. Reply with what it printed: first the step timings in a code block, then the plan exactly as written. Leave out the checkers' notes.

If it can't reach the server, say to start it in another terminal with `node server/local.mjs`. If it fails for another reason, show the error. Don't write the plan yourself.
