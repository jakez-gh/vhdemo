#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["langgraph>=1,<2", "langgraph-checkpoint-sqlite>=3,<4"]
# ///
"""The /prep-week flow with the order of steps in code, using LangGraph.

    node server/local.mjs                                   # first, in another terminal
    uv run graph/week_graph.py                              # Harlan Pike and Petra Novak
    uv run graph/week_graph.py "Petra Novak" "Naomi Tamura"
    uv run graph/week_graph.py --thread a --stop-before check   # stop partway
    uv run graph/week_graph.py --thread a                       # resume where it stopped
    uv run graph/week_graph.py --diagram                        # print the graph

LangGraph decides what runs next. Each agent step is still Claude Code (claude -p), using the plugin's own agents.
"""
import argparse, json, operator, os, re, shutil, sqlite3, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path
from typing import Annotated, TypedDict

from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import RetryPolicy, Send

ROOT = Path(__file__).resolve().parent.parent
SERVER = f"http://localhost:{os.environ.get('PORT', 8787)}/fernhollow/mcp"
MODEL = "claude-sonnet-5-6"
SKILL = (ROOT / "plugin-src/skills/pre-meeting-brief/SKILL.md").read_text()
# The plan's format and rules come from the skill, so both versions write the same page.
PLAN_FORMAT = "## The plan" + (ROOT / "plugin-src/skills/prep-week/SKILL.md").read_text().split("## The plan", 1)[1]
# This version doesn't hand out full briefs afterwards, so the plan mustn't offer them.
PLAN_FORMAT = re.sub(r"- \*\*One last line before the footer.*\n|\nIf the advisor then asks.*\n", "", PLAN_FORMAT)
WORK = Path(tempfile.gettempdir()) / f"week-graph-{os.getuid()}"


class AgentError(Exception):
    """A step that didn't deliver. LangGraph runs it again."""


class Week(TypedDict, total=False):
    names: list[str]
    profile: dict
    clients: list[dict]
    not_prepared: list[str]
    briefs: Annotated[dict, operator.or_]    # Parallel steps each add their own client.
    findings: Annotated[dict, operator.or_]
    plan: str


def records(tool, **arguments):
    """Calls the MCP server directly. No model is needed to look a client up."""
    body = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool, "arguments": arguments}}
    request = urllib.request.Request(SERVER, json.dumps(body).encode(), {"content-type": "application/json"})
    with urllib.request.urlopen(request, timeout=10) as response:
        return json.loads(json.load(response)["result"]["content"][0]["text"])


def claude(prompt, agent=None, household=None):
    """Runs one step in Claude Code. With an agent, it can read that one household and nothing else."""
    command = ["claude", "-p", prompt, "--model", MODEL, "--strict-mcp-config", "--setting-sources", ""]
    env = {**os.environ, "ENABLE_CLAUDEAI_MCP_SERVERS": "false", "CLAUDE_CODE_DISABLE_BACKGROUND_TASKS": "1"}
    if agent:
        settings = json.loads((ROOT / "scripts/demo_settings.json").read_text())
        settings["hooks"]["PreToolUse"].append({
            "matcher": "mcp__client-records__get_household_record",
            "hooks": [{"type": "command", "command": f'node "{ROOT / "graph/one-household.mjs"}" || exit 2'}],
        })
        env["HOUSEHOLD"] = household
        command += ["--plugin-dir", str(WORK / "plugin"), "--mcp-config", str(WORK / "mcp.json"), "--agent", f"graph:{agent}",
                    "--allowedTools", "mcp__client-records", "--settings", json.dumps(settings)]
    else:
        command += ["--tools", ""]  # Writing steps only write.
    done = subprocess.run(command, cwd=WORK / "empty", env=env, capture_output=True, text=True, timeout=300,
                          stdin=subprocess.DEVNULL)
    if done.returncode or not done.stdout.strip():
        raise AgentError((done.stderr or done.stdout or "no reply").strip()[:300])
    return done.stdout.strip()


def build_agents():
    """Puts the plugin's two agents in a temporary folder, without the plugin's own hooks."""
    plugin = WORK / "plugin"
    shutil.rmtree(plugin, ignore_errors=True)
    (WORK / "empty").mkdir(parents=True, exist_ok=True)
    (plugin / ".claude-plugin").mkdir(parents=True)
    (plugin / ".claude-plugin/plugin.json").write_text('{"name": "graph", "version": "0.0.1", "description": "graph"}')
    subprocess.run(["bash", str(ROOT / "scripts/build_plugin.sh"), "--to", str(plugin), "graph", "mcp__client-records"], check=True)
    shutil.rmtree(plugin / "hooks")
    (WORK / "mcp.json").write_text(json.dumps({"mcpServers": {"client-records": {"type": "http", "url": SERVER}}}))


# The steps. Each takes the state and returns what it adds to it.

def find(state):
    profile = records("get_firm_profile")
    clients, not_prepared = [], []
    for name in state["names"]:
        households = records("find_household", name=name).get("households", [])
        if len(households) > 1:
            sys.exit(f"More than one household matches {name}. Use the full name.")
        if households:
            clients.append(households[0])
        else:
            not_prepared.append(name)
    return {"profile": profile, "clients": clients, "not_prepared": not_prepared}


def prepare(task):
    client = task["client"]
    prompt = (f"Client: {client['household_name']}\nhousehold_id: {client['household_id']}\n"
              f"Next meeting: {json.dumps(client['next_meeting'])}\n\n{SKILL}")
    return {"briefs": {client["household_id"]: claude(prompt, "client-preparer", client["household_id"])}}


def write(state, instruction, material):
    plan = claude(f"{instruction}\n\n{PLAN_FORMAT}\n\nFirm profile:\n{json.dumps(state['profile'])}\n\n"
                  f"Not in the advisor's book: {', '.join(state['not_prepared']) or 'none'}\n\n{material}")
    # Any part of a name counts: "Novak-Bell" can appear as "Petra Novak".
    missing = [c["household_name"] for c in state["clients"]
               if not any(part in plan for part in re.split(r"\W+", c["household_name"]) if len(part) > 2)]
    if missing or state["profile"]["brief"]["footer"] not in plan:
        raise AgentError(f"The plan is incomplete: {missing or 'no footer'}")
    return {"plan": plan}


def draft(state):
    briefs = "\n\n---\n\n".join(state["briefs"].values())
    return write(state, "Write the advisor's week plan from these client briefs.", f"Briefs:\n{briefs}")


def check(task):
    household = task["client"]["household_id"]
    prompt = (f"household_id: {household}\nApproved sources: {', '.join(task['sources'])}\n"
              f"Client: {task['client']['household_name']}\nDraft (check only what it says about this client):\n{task['plan']}")
    return {"findings": {household: claude(prompt, "fact-checker", household)}}


def fix(state):
    problems = "\n".join(f"{household}: {found}" for household, found in state["findings"].items() if not passed(found))
    return write(state, "Correct these problems in the week plan and reply with the whole plan, nothing else.",
                 f"Problems:\n{problems}\n\nPlan:\n{state['plan']}")


# The order. This is what was a numbered list in the skill.

def passed(finding):
    return finding.strip().strip("*").startswith("PASS")


def to_preparers(state):
    return [Send("prepare", {"client": client}) for client in state["clients"]] or END


def to_checkers(state):
    # The whole draft goes to each checker, one client's name at a time.
    return [Send("check", {"client": client, "plan": state["plan"], "sources": state["profile"]["allowed_sources"]})
            for client in state["clients"]]


def after_checks(state):
    return END if all(passed(found) for found in state["findings"].values()) else "fix"


def build(checkpointer=None, stop_before=None):
    graph = StateGraph(Week)
    retry = RetryPolicy(max_attempts=3)
    graph.add_node("find", find)
    for step in (prepare, draft, check, fix):
        graph.add_node(step.__name__, step, retry_policy=retry)
    graph.add_edge(START, "find")
    graph.add_conditional_edges("find", to_preparers, ["prepare", END])
    graph.add_edge("prepare", "draft")           # Runs once, after every preparer has finished.
    graph.add_conditional_edges("draft", to_checkers, ["check"])
    graph.add_conditional_edges("check", after_checks, ["fix", END])
    graph.add_edge("fix", END)
    return graph.compile(checkpointer=checkpointer, interrupt_before=[stop_before] if stop_before else [])


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("names", nargs="*", default=["Harlan Pike", "Petra Novak"])
    parser.add_argument("--thread", default=str(time.time_ns()), help="name a run, to resume it later")
    parser.add_argument("--stop-before", choices=["prepare", "draft", "check", "fix"])
    parser.add_argument("--diagram", action="store_true")
    args = parser.parse_args()
    if args.diagram:
        print(build().get_graph().draw_mermaid())
        return
    build_agents()
    # Progress is saved after every step, so a run can stop and carry on later.
    saver = SqliteSaver(sqlite3.connect(WORK / "runs.db", check_same_thread=False))
    app = build(saver, args.stop_before)
    config = {"configurable": {"thread_id": args.thread}}
    saved = app.get_state(config)
    start = time.time()
    if saved.values and not saved.next:
        print("This run already finished. Showing its saved plan.")
    else:
        if saved.next:
            print(f"Resuming before: {', '.join(sorted(set(saved.next)))}")
        for event in app.stream(None if saved.next else {"names": args.names}, config, stream_mode="updates"):
            for step, added in event.items():
                if step.startswith("__"):
                    continue
                who = ", ".join((added or {}).get("briefs") or (added or {}).get("findings") or [])
                print(f"{time.time() - start:6.1f}s  {step:<8} {who}", flush=True)
    state = app.get_state(config)
    if state.next:
        print(f"\nStopped before {state.next[0]}. Resume with: uv run graph/week_graph.py --thread {args.thread}")
        return
    for household, found in state.values.get("findings", {}).items():
        print(f"\nChecker, {household}: {found}")
    print("\n" + state.values.get("plan", "No client is in this advisor's book, so there is no plan."))


if __name__ == "__main__":
    main()
