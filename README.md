# Adapting a Claude skill to a specific firm

A 30-minute technical demo: take a standard wealth management skill, change it to fit one advisory firm, and show that the result works.

**Status:** in progress. The fictional firm, its records, the MCP server and the adapted skill are ready. The skill's tests found a failure, which is fixed: see [the results](evals/RESULTS.md). The plugin comes next. All firms, people and data in the demo are fictional.

## The idea

A general-purpose skill doesn't know a firm's rules, data sources or approval process. The demo runs the standard skill and the adapted skill on the same request, so the difference is easy to see, then shows the plugin, data connection, access rules and tests behind it.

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

## Contents

| Document                                | What it covers                                                   |
|-----------------------------------------|------------------------------------------------------------------|
| [Requirements](docs/requirements.md)    | What the demo must show, in priority order, and how to check it  |
| [Architecture](docs/architecture.md)    | The development environment, and what is reusable or firm-specific |
| [Walkthrough](docs/walkthrough.md)      | Slides and running order for 30 minutes                          |
| [Skill test results](evals/RESULTS.md)  | One failure, found and fixed, with results before and after      |

## Files and folders

See [index.md](index.md). Each folder that has files in it has its own `index.md` too.
