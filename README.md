# Adapting a Claude skill to a specific firm

A 30-minute technical demo: take a standard wealth management skill, change it to fit an advisory firm, show that the result works, then have a small team of agents prepare several meetings with it.

All firms, people and data in the demo are fictional.

**To run it on your computer, follow the [setup guide](docs/setup.md).**

## The idea

A general-purpose skill doesn't know a firm's rules, data sources or approval process. Here, three records disagree about one client's plan to buy a lake house. [Anthropic's skill](backups/standard-skill.md) stopped and asked the advisor. [The adapted skill](backups/petra-brief.md) delivers a brief that shows every version and turns the conflict into a question for the client. A [second firm](backups/larkmoor-brief.md) uses the same skill with different rules and gets a different brief.

An advisor rarely has just one meeting. `/prep-week` splits the work into three jobs, the way a careful office would: a preparer for each client, so their facts don't get mixed up, a fact-checker for each client, because writers shouldn't check their own work, and a lead that puts it all on one page.

## Run the demo

Every person and client record here is made up. The demo takes about ten minutes to walk through.
To see it before installing anything, watch the [6-minute captioned video](docs/demo.mp4) (no sound).

### 1. What you need

- [Claude Code](https://code.claude.com/docs/en/setup), signed in. If a request fails with a sign-in error, run `claude auth login`.
- Node 22 or later, and Python 3.
- [uv](https://docs.astral.sh/uv/getting-started/installation/), only for the LangGraph version.

Requests to Claude count against your own Claude plan or API account.

### 2. Get the code

Open a terminal and run:

```
git clone https://github.com/jakez-gh/vhdemo
cd vhdemo
```

### 3. Run it in the browser

One terminal is enough. From the `vhdemo` folder:

```
node web/chat.mjs
```

It prints `Open http://localhost:8791`. Open that address, and leave the terminal running. Then:

1. **Sign in.** Choose Fernhollow and Dana Whitfield. The sign-in stands in for a firm's single sign-on, so there is no password.
2. **Prepare the week.** Press the button and type `Harlan Pike, Petra Novak, Naomi Tamura`. The right side shows each agent at work, and takes about half a minute to finish. Naomi Tamura belongs to the other advisor, so the plan says that client was not prepared.
3. **Open one brief.** Press **Full brief** and type `Petra Novak`. The records disagree about the lake house, and the brief shows each version.
4. **Run the same week with LangGraph.** Press the button and type the same names. It stops before the fact-checks. Press **Resume the checks**.
5. **Change firm and advisor.** Sign out, choose Larkmoor and Marcus Reyes, and prepare `Naomi Tamura`. Larkmoor hasn't approved email, so the plan doesn't use it.

To stop, press Ctrl+C in the terminal.

### 4. Or run it in Claude Code

This is how an advisor who has the plugin would use it. It needs three terminals, each opened in the `vhdemo` folder, and always acts for Dana Whitfield (`ADV-01`).

| Terminal | Type this                        | What it does                                                          |
|----------|----------------------------------|-----------------------------------------------------------------------|
| 1        | `node server/local.mjs`          | Serves the client records, and prints a line for each request         |
| 2        | `bash scripts/demo.sh fernhollow` | Opens Claude Code with one firm's plugin and none of your settings   |
| 3        | `node scripts/show_agents.mjs`   | Shows the agents at work at <http://localhost:8788>                   |

Start terminal 1 first. In terminal 2, ask:

```
/meeting-prep-fernhollow:prep-week Harlan Pike, Petra Novak
Show me Petra Novak's full brief
```

Use `larkmoor` in place of `fernhollow` for the other firm.

For the LangGraph version, keep terminal 1 running and type this in terminal 2, after leaving Claude Code with `/exit`:

```
uv run graph/week_graph.py --thread demo --stop-before check "Harlan Pike" "Petra Novak"
uv run graph/week_graph.py --thread demo      # carries on where it stopped
```

A thread that has finished only shows its saved plan, so use a new `--thread` name to run again.

### 5. Check the results without asking Claude

These re-grade saved replies and take seconds:

```
node --test                                                     # access rules, hooks, live view and web page
python3 scripts/check_sample_data.py                            # where the records disagree
python3 evals/run_evals.py --grade evals/results/before.json    # the skill breaking its rules
python3 evals/run_evals.py --grade evals/results/after.json     # the same checks after the fix
python3 evals/run_evals.py --grade evals/results/models-sonnet.json  # accuracy and cost: also models-haiku, models-opus
python3 evals/run_week.py --grade evals/results/week-team-4.json  # a team of agents, with time and cost
```

[evals/RESULTS.md](evals/RESULTS.md) explains what they show, including how often each model kept the rules.

### If something goes wrong

| What you see                           | What to do                                                                           |
|----------------------------------------|--------------------------------------------------------------------------------------|
| `EADDRINUSE`                           | Something already uses that port. Stop it, or run `PORT=8800 node web/chat.mjs`      |
| `The server isn't ready`               | Start `node server/local.mjs` in terminal 1                                          |
| A sign-in or authentication error      | Run `claude auth login`                                                              |
| Claude is unavailable or slow          | Show the saved replies in [backups/](backups/index.md), or press **Saved run** in the view on port 8788 |

## How it fits together

```mermaid
flowchart LR
  A[Advisor asks Claude] --> S[Meeting-prep skill<br/>same for every firm]
  S --> M[MCP server<br/>enforces the access rules]
  P[Firm profile<br/>sources, wording, layout] --> M
  M --> D[(CRM, plan, email)]
  M --> L[Audit log]
  S --> B[Brief with sources]
  B --> C[Stop check<br/>was a brief delivered?]
  C --> R[Advisor reviews]
```

For several meetings, a lead agent shares out the work. This is the demo's example, with two clients. More clients means more agents doing the same jobs. Every agent uses the same MCP server, so the same access rules apply.

```mermaid
flowchart LR
  A[Advisor names<br/>the clients] --> L[Lead agent<br/>finds them]
  L --> P1[Preparer<br/>client 1]
  L --> P2[Preparer<br/>client 2]
  P1 --> D[Lead agent<br/>drafts the plan]
  P2 --> D
  D --> C1[Fact-checker<br/>client 1]
  D --> C2[Fact-checker<br/>client 2]
  C1 --> F[Lead agent<br/>fixes and delivers]
  C2 --> F
  F --> R[Advisor reviews]
```

| Part         | What it does                                                         | Where                                                    |
|--------------|----------------------------------------------------------------------|----------------------------------------------------------|
| Plugin       | The package a firm installs: skills, agents, hooks and one address   | [plugins/](plugins/index.md)                             |
| Skill        | Tells Claude the steps, and how to write the brief                   | [SKILL.md](plugin-src/skills/pre-meeting-brief/SKILL.md) |
| Week skill   | Tells the lead agent how to share out a week and combine the results | [prep-week](plugin-src/skills/prep-week/SKILL.md)        |
| Agents       | A preparer and a fact-checker, each started once for every client    | [agents/](plugin-src/agents/)                            |
| Hooks        | Keep each agent to one client, and send back unfinished work once    | [hooks/](plugin-src/hooks/)                              |
| MCP server   | Three read-only tools. Decides what Claude can see                   | [server/](server/index.md)                               |
| Firm profile | One firm's approved sources, rules, sections and footer              | [firm-profiles/](server/firm-profiles/)                  |
| Live view    | Shows on one page what every agent is doing                          | [show_agents.mjs](scripts/show_agents.mjs)               |
| Tests        | Check the access rules, the hooks and Claude's replies               | [tests/](tests/index.md), [evals/](evals/index.md)       |

### The same flow with the order in code

A skill plus hooks fits here: the flow is short and fixed, and it installs into the tool advisors already use. If a firm needed guaranteed step order, retries or resuming halfway, the sequencing would move into code. [graph/week_graph.py](graph/week_graph.py) shows that with LangGraph. It uses the same preparer and fact-checker agents and the same MCP server.

```
node server/local.mjs            # in another terminal
uv run graph/week_graph.py       # needs uv and a signed-in Claude Code
```

Or, in Claude Code opened in this folder: `/prep-week-langgraph Harlan Pike, Petra Novak`.

## What a firm can change

Each of these is a setting in the firm's profile. The skills and agents stay the same.

| Setting          | Fernhollow                | Larkmoor                         |
|------------------|---------------------------|----------------------------------|
| Approved sources | CRM, plan and email       | CRM and plan                     |
| First section    | Records that disagree     | Household summary                |
| Extra wording    | None                      | Says that email wasn't checked   |
| Footer           | Internal preparation only | Supervisor review before sharing |

Adding a firm takes a new profile, its name in `server/tools.mjs`, and a small plugin folder listed in the marketplace. The build script fills that folder with the shared skills and agents.

## Data boundaries

- **One advisor's clients only.** The server refuses anyone else's, and gives the same answer as for a name that doesn't exist.
- **Approved sources only.** A source that the firm hasn't approved is refused, even if Claude asks for it.
- **Private fields never leave the server.** Tax IDs and birth dates are removed first.
- **One client for each agent.** When a team prepares a week, a script blocks a preparer or checker from reading a second client.
- **Read-only.** No tool lists clients, changes a record or sends anything.
- **Every call that reaches the server is logged,** including refused ones. In this demo the log is printed, not stored.
- **No real sign-in yet.** The demo server acts for one made-up advisor, and the browser demo lets you pick either one without a password. Don't put real client data in either.

## Starting point

The standard version is the `pre-meeting` skill from Anthropic's [Claude for Financial Advisors](https://github.com/anthropics/claude-for-financial-advisors) plugin, version 2.2.1. An unchanged copy is in [plugins/](plugins/index.md), under its Apache 2.0 license.

## Install the plugin

To use the skills in your own Claude Code, start the server with `node server/local.mjs`, then in another terminal:

```
claude plugin marketplace add jakez-gh/vhdemo
claude plugin install meeting-prep-fernhollow@vhdemo
```

Then ask Claude: *Prep me for my meeting with Petra*.

## From example to production

None of this is built. It is what a real firm would need next.

- **Sign-in:** the server takes the advisor from the firm's own sign-in, in place of the fixed demo advisor.
- **Data:** read-only connections replace the sample files. Google Drive, Slack and Confluence would follow each person's existing permissions.
- **Separation:** each firm gets its own server and private marketplace, all built from the same source.
- **Rollout:** test each version, try it with a few advisors, then release it. To undo a release, go back to the earlier version.
- **Monitoring:** keep the audit log with the firm's other logs, and run the tests again when the skill or the model changes.

## Contents

| Document                               | What it covers                                                               |
|----------------------------------------|------------------------------------------------------------------------------|
| [Setup guide](docs/setup.md)           | How to run the demo on a new computer                                        |
| [Requirements](docs/requirements.md)   | What the demo must show, in priority order, and how to check it              |
| [Architecture](docs/architecture.md)   | The development environment, and what is reusable or firm-specific           |
| [Walkthrough](docs/walkthrough.md)     | The 30-minute script: what to ask and what to point out                      |
| [Saved replies](backups/index.md) | Real replies for each live step                                              |
| [Skill test results](evals/RESULTS.md) | What failed, both fixes, and the results, including one agent against a team |

## Files and folders

See [index.md](index.md). The main folders each have their own `index.md` too.
