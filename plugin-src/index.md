# plugin-src: the skill source

The skill is generic. The firm's rules come from the server when it runs.

| Item                                | What it is                                                                              |
|-------------------------------------|-----------------------------------------------------------------------------------------|
| `skills/pre-meeting-brief/SKILL.md` | The adapted skill: when to use it, the steps, the sections and the rules                |
| `hooks/hooks.json`                  | Tells Claude Code to run the stop check whenever Claude is about to stop                |
| `hooks/require-brief.mjs`           | The stop check: if records were read but no brief was written, Claude is sent back once |
| `skills/pre-meeting-brief/LICENSE`  | Apache License 2.0, kept because the skill is based on Anthropic's                      |
