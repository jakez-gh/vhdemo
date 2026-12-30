# Adapting a Claude skill to a specific firm

A 30-minute technical demo: take a standard wealth management skill, change it to fit one advisory firm, and show that the result works.

**Status:** in progress. The fictional firm and its sample data are ready. Check them with `python3 scripts/check_sample_data.py`. All firms, people and data in the demo are fictional.

## The idea

A general-purpose skill doesn't know a firm's rules, data sources or approval process. The demo runs the standard skill and the adapted skill on the same request, so the difference is easy to see, then shows the plugin, data connection, access rules and tests behind it.

## Contents

| Document                                | What it covers                                                   |
|-----------------------------------------|------------------------------------------------------------------|
| [Requirements](docs/requirements.md)    | What the demo must show, in priority order, and how to check it  |
| [Architecture](docs/architecture.md)    | The development environment, and what is reusable or firm-specific |
| [Walkthrough](docs/walkthrough.md)      | Slides and running order for 30 minutes                          |

## Folders

Folders that aren't built yet are empty.

| Folder                  | What goes in it                                                     |
|-------------------------|---------------------------------------------------------------------|
| `.claude-plugin/`       | The marketplace file that lists the plugins                         |
| `plugin-src/skills/`    | Skill source, shared by every firm                                  |
| `plugins/`              | Installable plugins: the standard one and one for each firm         |
| `server/`               | The MCP server that provides data and enforces access               |
| `server/firm-profiles/` | What differs between firms: sources, rules, sections and approvers  |
| `server/sample-data/`   | Fictional client records                                            |
| `scripts/`              | Checks on the sample data                                           |
| `tests/`                | Tests of the server's access rules                                  |
| `evals/`                | Test requests for the skills, and their results                     |
| `demo/backups/`         | Saved results to show if the live demo fails                        |
| `presentation/`         | Slides                                                              |
| `research/`             | Experiments and white papers, not installed                         |
| `docs/`                 | Requirements, architecture and walkthrough                          |
