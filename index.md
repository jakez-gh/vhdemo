# What is in this repository

Each folder that has files in it also has its own `index.md`.

| Item              | What it is                                                                                          |
|-------------------|-----------------------------------------------------------------------------------------------------|
| `README.md`       | What the demo is, its status and how to run it                                                      |
| `.claude-plugin/` | `marketplace.json`: the list Claude reads to find and install our plugins                           |
| `.github/`        | `workflows/check.yml`: runs every check that doesn't need Claude, on each push                      |
| `.gitignore`      | Leaves out each person's own editor settings                                                        |
| `demo/`           | `backups/` holds real saved replies to show if the live demo fails                                  |
| `docs/`           | Requirements, architecture and the 30-minute running order                                          |
| `evals/`          | Tests of the skill's replies, with the results before and after a fix, and one agent against a team |
| `plugin-src/`     | The source of our skills, agents and hooks, shared by every firm                                    |
| `plugins/`        | Installable plugins: Anthropic's original and our two firms' versions                               |
| `presentation/`   | Empty. The slides are kept outside this repository                                                  |
| `research/`       | Empty for now. For experiments and white papers, kept apart from what gets installed                |
| `scripts/`        | The live view of the agents, checks to run by hand, and the script that builds the plugins          |
| `server/`         | The MCP server: gives Claude the client records and enforces who can see what                       |
| `tests/`          | Automated tests of the server's access rules, the plugin's hooks and the live view                  |
