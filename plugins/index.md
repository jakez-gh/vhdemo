# plugins: what gets installed

A plugin is a folder that Claude can install. It bundles skills, connections and settings under one version number.

| Item                             | What it is                                                                                       |
|----------------------------------|--------------------------------------------------------------------------------------------------|
| `claude-for-financial-advisors/` | Anthropic's plugin, version 2.2.1, unchanged. The starting point and the "before" in the demo    |
| `meeting-prep-fernhollow/`       | Our plugin for Fernhollow, version 1.3.1. The "after" in the demo                                |
| `meeting-prep-larkmoor/`         | The same for a second firm, version 1.3.1. Only the names, description and server address differ |

## Inside each `meeting-prep-…/` plugin

The last three are generated. Change them in `plugin-src/`, then run `bash scripts/build_plugin.sh`.

| Item                         | What it is                                                                                      |
|------------------------------|-------------------------------------------------------------------------------------------------|
| `.claude-plugin/plugin.json` | The plugin's name, version and description. Raise the version with every change                 |
| `.mcp.json`                  | One connection, to this firm's client records                                                   |
| `hooks/`                     | A copy of `plugin-src/hooks/`: the scripts that keep agents apart and check the result          |
| `agents/`                    | Built from `plugin-src/agents/`: the client preparer and the fact-checker                       |
| `skills/`                    | Built from `plugin-src/skills/`: the meeting brief and the week plan                            |

## Inside `claude-for-financial-advisors/`

Copied from [Anthropic's repository](https://github.com/anthropics/claude-for-financial-advisors) at commit `15b480a`, under the Apache License 2.0. Don't edit it: the comparison only means something if the original stays original.

| Item                              | What it is                                                                           |
|-----------------------------------|--------------------------------------------------------------------------------------|
| `.claude-plugin/plugin.json`      | The plugin's name, version and description                                           |
| `.claude-plugin/marketplace.json` | Lets people install the plugin from Anthropic's repository                           |
| `.mcp.json`                       | 37 connections to real financial systems. Don't sign in to any of them for this demo |
| `skills/`                         | The eight skills, one folder each                                                    |
| `agents/`                         | Seven helpers that a skill can hand a narrow job to, such as reading one source      |
| `partials/`                       | Shared rules and connector notes                                                     |
| `providers/`                      | Material specific to CAIS, Capital Group and Schwab                                  |
| `.github/`                        | Anthropic's own repository settings. They do nothing here                            |
| `README.md`                       | Anthropic's guide to the plugin                                                      |
| `LICENSE`                         | Apache License 2.0. Must stay with any copy                                          |
| Other `.md` files                 | Anthropic's contribution, conduct and security policies                              |

| Skill                        | What it does                                                     |
|------------------------------|------------------------------------------------------------------|
| `pre-meeting`                | Prepares the advisor for a client meeting. **We adapt this one** |
| `post-meeting`               | Turns meeting notes into a CRM note and action items             |
| `compliance`                 | Checks client-facing text against SEC rules                      |
| `prospect-intake`            | Summarizes a prospect's statements                               |
| `portfolio-rebalance-review` | Reviews drift and drafts a rebalance plan                        |
| `alts-brief`                 | Summarizes a household's alternative investments                 |
| `estate-and-tax-brief`       | Compares the estate plan with account titles                     |
| `onboarding`                 | First-run setup                                                  |
