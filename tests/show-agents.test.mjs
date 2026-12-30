// The agent view: it reads Claude Code's session files, so these tests pin the parts of them it relies on.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { readRun } from "../scripts/show_agents.mjs";

const line = (second, type, content) => ({ type, timestamp: new Date(1e12 + second * 1000).toISOString(), message: { content } });
const call = (second, id, name, input) => line(second, "assistant", [{ type: "tool_use", id, name, input }]);
const answer = (second, id, text) => line(second, "user", [{ type: "tool_result", tool_use_id: id, content: [{ type: "text", text }] }]);
const command = line(0, "user", "<command-message>x:prep-week</command-message>\n<command-name>/x:prep-week</command-name>");

function session(entries, subagent) {
  const folder = mkdtempSync(join(tmpdir(), "session-"));
  const write = (path, list) => writeFileSync(path, list.map((e) => JSON.stringify(e)).join("\n"));
  write(join(folder, "s.jsonl"), entries);
  mkdirSync(join(folder, "s/subagents"), { recursive: true });
  writeFileSync(join(folder, "s/subagents/agent-1.meta.json"), JSON.stringify({ toolUseId: "a" }));
  write(join(folder, "s/subagents/agent-1.jsonl"), subagent);
  return join(folder, "s.jsonl");
}

const working = [
  command,
  call(1, "f1", "mcp__find_household", { name: "Petra Novak" }),
  answer(2, "f1", '{"status":"ok","households":[{"household_id":"HH-2001"}]}'),
  call(2, "f2", "mcp__find_household", { name: "Naomi Tamura" }),
  answer(3, "f2", '{"status":"not_in_your_book"}'),
  call(4, "a", "Agent", { subagent_type: "x:client-preparer", prompt: "household_id: HH-2001" }),
];
const subagent = [
  call(5, "r1", "mcp__get_household_record", { household_id: "HH-2001", source: "crm" }),
  answer(6, "r1", '{"status":"ok","record":{"record_id":"CRM-2001"}}'),
  call(7, "r2", "mcp__get_household_record", { household_id: "HH-2003", source: "crm" }),
  answer(8, "r2", "This agent works on HH-2001 only. It can't read another household."),
  line(9, "assistant", [{ type: "text", text: "The brief" }]),
];

test("a run in progress shows who was found, who is working and what was blocked", () => {
  const run = readRun(session(working, subagent), 1e12 + 10_000);
  assert.deepEqual([run.finished, run.elapsed], [false, 10]);
  assert.deepEqual(run.clients.map((c) => [c.name, c.household]), [["Petra Novak", "HH-2001"], ["Naomi Tamura", null]]);
  assert.deepEqual([run.agents[0].start, run.agents[0].end], [4, null]);
  assert.deepEqual(run.agents[0].reads.map((r) => [r.household_id, r.blocked]), [["HH-2001", false], ["HH-2003", true]]);
});

test("a record that the lead opens itself is reported", () => {
  assert.deepEqual(readRun(session(working, subagent)).leadReads, []);
  assert.deepEqual(readRun(session([...working, call(7, "r", "mcp__get_household_record", { household_id: "HH-2001", source: "crm" })], subagent)).leadReads, [7]);
});

test("a finished run ends with the plan", () => {
  const run = readRun(session([...working, answer(9, "a", "The brief"), line(12, "assistant", [{ type: "text", text: "# Week of January 11" }])], subagent));
  assert.deepEqual([run.finished, run.elapsed, run.agents[0].end, run.agents[0].returned], [true, 12, 9, "The brief"]);
});

test("an agent that answers through the hand-back tool is read the same way", () => {
  const handBack = [...subagent.slice(0, -1), call(9, "h", "SubagentHandback", { message: "PASS" })];
  assert.equal(readRun(session([...working, answer(9, "a", "Delivered as a message")], handBack)).agents[0].returned, "PASS");
});

test("an agent in the background is working until it hands its answer back", () => {
  const launched = { ...answer(5, "a", "Launched"), toolUseResult: { status: "async_launched" } };
  const notice = line(9, "user", "<task-notification>done</task-notification>");
  const plan = line(12, "assistant", [{ type: "text", text: "# Week of January 11" }]);
  assert.equal(readRun(session([...working, launched], subagent.slice(0, -1))).agents[0].end, null);
  const run = readRun(session([...working, launched, notice, plan], [...subagent.slice(0, -1), call(8, "h", "SubagentHandback", { message: "PASS" })]));
  assert.deepEqual([run.finished, run.agents[0].end], [true, 8]);
});

test("a session that only mentions the command isn't a run", () => {
  assert.equal(readRun(session([line(0, "user", "What does <command-name>/x:prep-week</command-name> do?")], [])), null);
});
