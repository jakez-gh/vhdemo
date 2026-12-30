# Set up and run the demo on a new computer

This takes you from nothing to a running demo. All firms, people and data are fictional.

## 1. Install what it needs

| Tool        | Needed for                  | Check it with       | Get it                                  |
|-------------|-----------------------------|---------------------|-----------------------------------------|
| Git         | Copying the repository      | `git --version`     | <https://git-scm.com/downloads>         |
| Node 22+    | The server and the tests    | `node --version`    | <https://nodejs.org>                    |
| Python 3    | The sample data and results | `python3 --version` | <https://www.python.org/downloads/>     |
| Claude Code | Everything that asks Claude | `claude --version`  | <https://code.claude.com/docs/en/setup> |
| uv          | Only the LangGraph version  | `uv --version`      | <https://docs.astral.sh/uv/>            |

It has been run on Linux. The scripts are written for `bash` and Linux tools, so on Windows use [WSL](https://learn.microsoft.com/windows/wsl/install). On macOS some scripts may fail.

Then run `claude` once and sign in with `/login`. You need a Claude subscription or an API account, and the demo's use counts against it.

## 2. Copy the repository and check it

```
git clone https://github.com/jakez-gh/vhdemo
cd vhdemo
node --test                            # access rules, hooks and live view
python3 scripts/check_sample_data.py   # the records that disagree
```

These don't use Claude. If both finish without a failure, the computer is ready.

## 3. Start the server

In its own terminal, in the `vhdemo` folder, and leave it running:

```
node server/local.mjs
```

It prints one address for each firm, then a line for every request.

## 4. Run the demo

In a second terminal, in the `vhdemo` folder:

```
bash scripts/demo.sh fernhollow
```

This opens Claude with the plugin loaded from this folder. Nothing is installed. If Claude asks whether you trust the folder, say yes.

Type these, one at a time:

| Type this                             | What you should see                                          |
|---------------------------------------|--------------------------------------------------------------|
| `Prep me for my meeting with Petra`   | A short brief that starts with the three lake house versions |
| `/prep-week Harlan Pike, Petra Novak` | A team of agents, then a one-page plan for both meetings     |

To see the second firm's rules, run `bash scripts/demo.sh larkmoor` and ask about Petra again.

## Optional: watch the agents

In another terminal, run `node scripts/show_agents.mjs` and open <http://localhost:8788>. **Saved run** shows an earlier run without using Claude.

## Optional: the LangGraph version

With the server still running:

```
uv run graph/week_graph.py
```

Or run `claude` in the `vhdemo` folder, not through `demo.sh`, and type `/prep-week-langgraph Harlan Pike, Petra Novak`. The first run downloads LangGraph.

## Optional: install the plugin for everyday use

The steps above don't change your Claude setup. To install the plugin instead:

```
claude plugin marketplace add jakez-gh/vhdemo
claude plugin install meeting-prep-fernhollow@vhdemo
```

To remove it:

```
claude plugin uninstall meeting-prep-fernhollow@vhdemo
claude plugin marketplace remove vhdemo
```

## If something goes wrong

| What you see                          | What to do                                                          |
|---------------------------------------|---------------------------------------------------------------------|
| `The server isn't ready`              | Start it (step 3)                                                   |
| `The server was started before...`    | Stop it with Ctrl+C and start it again                              |
| `address already in use`              | A server is already running. Use it, or close its terminal          |
| Claude says the model isn't available | The demo names `claude-sonnet-5-6`. Your account needs access to it |
| Claude asks you to sign in            | Run `claude auth login`                                             |

## Presenting it

The [walkthrough](walkthrough.md) is the 30-minute script, with its own checklist. Run `bash scripts/preflight.sh` just before.
