# What is in this repository

The main folders each have their own `index.md` too.

| Item              | What it is                                                                                          |
|-------------------|-----------------------------------------------------------------------------------------------------|
| `README.md`       | What the demo is and how to run it                                                                  |
| `.claude/`        | The `/prep-week-langgraph` command, which runs `graph/`                                              |
| `.claude-plugin/` | `marketplace.json`: the list Claude reads to find and install our plugins                           |
| `.github/`        | `workflows/check.yml`: runs every check that doesn't need Claude, on each push                      |
| `.gitignore`      | Leaves out each person's own editor settings                                                        |
| `backups/`        | Real saved replies to show if the live demo fails                                                  |
| `docs/`           | Requirements, architecture and the 30-minute running order                                          |
| `evals/`          | Tests of the skill's replies, with the results before and after a fix, and one agent against a team |
| `graph/`          | The week flow again, with LangGraph controlling the order of steps                                  |
| `plugin-src/`     | The source of our skills, agents and hooks, shared by every firm                                    |
| `plugins/`        | Installable plugins: Anthropic's original and our two firms' versions                               |
| `scripts/`        | The live view of the agents, checks to run by hand, and the script that builds the plugins          |
| `server/`         | The MCP server: gives Claude the client records and enforces who can see what                       |
| `tests/`          | Automated tests of the server's access rules, the plugin's hooks, the live view and the web page    |
| `web/`            | The demo in a browser: sign in, press a button, watch the agents                                    |
