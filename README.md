# Adapting a Claude skill to a specific firm

A 30-minute technical demo: take a standard wealth management skill, change it to fit an advisory firm, and show that the result works.

**Status:** ready to present. All firms, people and data in the demo are fictional.

## The idea

A general-purpose skill doesn't know a firm's rules, data sources or approval process. Here, three records disagree about one client's plan to buy a lake house. [Anthropic's skill](demo/backups/standard-skill.md) stopped and asked the advisor. [The adapted skill](demo/backups/petra-brief.md) delivers a brief that shows every version and turns the conflict into a question for the client. A [second firm](demo/backups/larkmoor-brief.md) uses the same skill with different rules and gets a different brief.

## How it fits together

```mermaid
flowchart LR
  A[Advisor asks Claude] --> S[Meeting-prep skill<br/>same for every firm]
  S --> M[MCP server<br/>checks who is asking]
  P[Firm profile<br/>sources, wording, layout] --> M
  M --> D[(CRM, plan, email)]
  M --> L[Audit log]
  S --> B[Brief with sources]
  B --> C[Stop check<br/>was a brief delivered?]
  C --> R[Advisor reviews]
```

| Part         | What it does                                                           | Where                                                    |
|--------------|------------------------------------------------------------------------|----------------------------------------------------------|
| Plugin       | The package a firm installs: the skill, the stop check and one address | [plugins/](plugins/index.md)                             |
| Skill        | Tells Claude the steps, and how to write the brief                     | [SKILL.md](plugin-src/skills/pre-meeting-brief/SKILL.md) |
| Stop check   | Sends Claude back once if it stops without a brief                     | [require-brief.mjs](plugin-src/hooks/require-brief.mjs)  |
| MCP server   | Three read-only tools. Decides what Claude can see                     | [server/](server/index.md)                               |
| Firm profile | One firm's approved sources, rules, sections and footer                | [firm-profiles/](server/firm-profiles/)                  |
| Tests        | Check the access rules, the stop check and Claude's replies            | [tests/](tests/index.md), [evals/](evals/index.md)       |

## What a firm can change

Each of these is a setting in the firm's profile. The skill stays the same.

| Setting          | Fernhollow                | Larkmoor                         |
|------------------|---------------------------|----------------------------------|
| Approved sources | CRM, plan and email       | CRM and plan                     |
| First section    | Records that disagree     | Household summary                |
| Extra wording    | None                      | Says that email wasn't checked   |
| Footer           | Internal preparation only | Supervisor review before sharing |
| Longest brief    | 400 words                 | 400 words                        |

## Data boundaries

- **One advisor's clients only.** The server refuses anyone else's, and gives the same answer as for a name that doesn't exist.
- **Approved sources only.** A source that the firm hasn't approved is refused, even if Claude asks for it.
- **Private fields never leave the server.** Tax IDs and birth dates are removed first.
- **Read-only.** No tool lists clients, changes a record or sends anything.
- **Every tool call is logged,** including refused ones.

## Starting point

The standard version is the `pre-meeting` skill from Anthropic's [Claude for Financial Advisors](https://github.com/anthropics/claude-for-financial-advisors) plugin, version 2.2.1. An unchanged copy is in [plugins/](plugins/index.md), under its Apache 2.0 license.

## Try what is built

```
python3 scripts/check_sample_data.py   # show where the records disagree
node --test                            # test the access rules
node server/local.mjs                  # start the MCP server
python3 evals/run_evals.py --grade evals/results/before.json   # the skill breaking its rules
python3 evals/run_evals.py --grade evals/results/after.json    # the same checks after the fix
```

## Install the plugin

Start the server first with `node server/local.mjs`, then in another terminal:

```
claude plugin marketplace add jakez-gh/vhdemo
claude plugin install meeting-prep-fernhollow@vhdemo
```

Then ask Claude: *Prep me for my meeting with Petra*.

To try it without installing or using personal settings:

```
bash scripts/demo.sh fernhollow   # or larkmoor
```

## From example to production

None of this is built. It is what a real firm would need next.

- **Sign-in:** the server takes the advisor from the firm's own sign-in, in place of the fixed demo advisor.
- **Data:** read-only connections replace the sample files. Google Drive, Slack and Confluence would follow each person's existing permissions.
- **Separation:** each firm gets its own server and private marketplace, all built from the same source.
- **Rollout:** test each version, try it with a few advisors, then release it. To undo a release, go back to the earlier version.
- **Monitoring:** keep the audit log with the firm's other logs, and run the tests again when the skill or the model changes.

## Contents

| Document                               | What it covers                                                     |
|----------------------------------------|--------------------------------------------------------------------|
| [Requirements](docs/requirements.md)   | What the demo must show, in priority order, and how to check it    |
| [Architecture](docs/architecture.md)   | The development environment, and what is reusable or firm-specific |
| [Walkthrough](docs/walkthrough.md)     | The 30-minute script: what to ask and what to point out            |
| [Saved replies](demo/backups/index.md) | Real replies for each live step                                    |
| [Skill test results](evals/RESULTS.md) | What failed, both fixes, and the results                           |

## Files and folders

See [index.md](index.md). Each folder that has files in it has its own `index.md` too.
