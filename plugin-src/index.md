# plugin-src: the source of the skills, agents and hooks

Everything here is generic. The firm's rules come from the server when it runs.

| Item                                | What it is                                                                                                 |
|-------------------------------------|------------------------------------------------------------------------------------------------------------|
| `skills/pre-meeting-brief/SKILL.md` | The adapted skill: when to use it, the steps, the sections and the rules                                   |
| `skills/prep-week/SKILL.md`         | The lead agent's instructions for a week: find the clients, share out the work, combine, check and deliver |
| `agents/client-preparer.md`         | Prepares one client's brief with the skill above. It can only read the firm's rules and client records     |
| `agents/fact-checker.md`            | Compares a draft with one client's records. It can only read client records                                |
| `hooks/hooks.json`                  | Tells Claude Code when to run each script below                                                            |
| `hooks/one-client.mjs`              | Blocks a preparer or checker from reading a second client                                                  |
| `hooks/require-week.mjs`            | Sends the lead back once if a client wasn't prepared or checked, or the plan isn't finished                |
| `hooks/require-brief.mjs`           | The stop check: if records were read but no brief was written, Claude is sent back once                    |
| `skills/pre-meeting-brief/LICENSE`  | Apache License 2.0, kept because the skill is based on Anthropic's                                         |
