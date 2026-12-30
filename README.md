# Adapting a Claude skill to a specific firm

A 30-minute technical demo: take a standard wealth management skill, change it to fit an advisory firm, and show that the result works.

**Status:** ready to present. All firms, people and data in the demo are fictional.

## The idea

A general-purpose skill doesn't know a firm's rules, data sources or approval process. Here, three records disagree about one client's plan to buy a lake house. [Anthropic's skill](demo/backups/standard-skill.md) stopped and asked the advisor. [The adapted skill](demo/backups/petra-brief.md) delivers a brief that shows every version and turns the conflict into a question for the client. A [second firm](demo/backups/larkmoor-brief.md) uses the same skill with different rules and gets a different brief.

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
