# What is in this repository

Each folder that has files in it also has its own `index.md`.

| Item              | What it is                                                                                        |
|-------------------|---------------------------------------------------------------------------------------------------|
| `README.md`       | What the demo is, its status and how to run it                                                    |
| `.claude-plugin/` | Empty for now. Will hold `marketplace.json`, the list Claude reads to find and install our plugin |
| `demo/`           | Empty for now. `backups/` will hold saved results to show if the live demo fails                  |
| `docs/`           | Requirements, architecture and the 30-minute running order                                        |
| `evals/`          | Empty for now. Will hold test requests for the adapted skill, and their results                   |
| `plugin-src/`     | Empty for now. `skills/` will hold the source of our adapted skill, shared by every firm          |
| `plugins/`        | Installable plugins: Anthropic's original, and later our firm's version                           |
| `presentation/`   | Empty for now. Will hold the slides                                                               |
| `research/`       | Empty for now. For experiments and white papers, kept apart from what gets installed              |
| `scripts/`        | Checks to run by hand                                                                             |
| `server/`         | The MCP server: gives Claude the client records and enforces who can see what                     |
| `tests/`          | Automated tests of the server's access rules                                                      |
