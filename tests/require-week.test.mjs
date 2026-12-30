// The week check: after /prep-week, every client had a preparer and then a checker, and the plan was delivered.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createTools } from "../server/tools.mjs";

const hook = new URL("../plugin-src/hooks/require-week.mjs", import.meta.url).pathname;
const tools = createTools({ firm: "fernhollow", advisorId: "ADV-01", log() {} });
const profile = tools.get_firm_profile.run();
const user = (content) => ({ type: "user", message: { content } });
const command = user("<command-message>x:prep-week</command-message>\n<command-name>/x:prep-week</command-name>\n<command-args>names</command-args>");
const answer = (value) => user([{ type: "tool_result", content: [{ type: "text", text: JSON.stringify(value) }] }]);
const find = (name) => answer(tools.find_household.run({ name }));
const agent = (kind, id) => ({ type: "assistant", message: { content: [{ type: "tool_use", id: `${kind} ${id}`, name: "Agent", input: { subagent_type: `x:${kind}`, prompt: `household_id: ${id}` } }] } });
const [PETRA, HARLAN] = ["HH-2001", "HH-2003"];
const start = [command, answer(profile), find("Petra"), find("Harlan"), find("Tamura")];
const prepared = [agent("client-preparer", PETRA), agent("client-preparer", HARLAN)];
const checked = [agent("fact-checker", PETRA), agent("fact-checker", HARLAN)];
const plan = `# Week of January 11, 2027\n\nPetra Novak: lake house\nHarlan Pike: retirement date\n\n${profile.brief.footer}`;

function stop(transcript, reply, extra = {}) {
  const path = join(mkdtempSync(join(tmpdir(), "week-")), "transcript.jsonl");
  writeFileSync(path, transcript.map((e) => JSON.stringify(e)).join("\n"));
  const run = spawnSync("node", [hook], { encoding: "utf8", input: JSON.stringify({ transcript_path: path, last_assistant_message: reply, ...extra }) });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout ? JSON.parse(run.stdout).reason : "allowed";
}

test("a finished week is left alone", () => {
  assert.equal(stop([...start, ...prepared, ...checked], plan), "allowed");
});

test("a client with no preparer is sent back, once", () => {
  const turn = [...start, prepared[0], ...checked];
  assert.match(stop(turn, plan), /a client-preparer for Pike \(HH-2003\)/);
  assert.equal(stop(turn, plan, { stop_hook_active: true }), "allowed");
});

test("a client whose facts weren't checked after the brief is sent back", () => {
  assert.match(stop([...start, ...prepared, checked[0]], plan), /a fact-checker for Pike/);
  assert.match(stop([...start, ...checked, ...prepared], plan), /a fact-checker for Novak-Bell .*a fact-checker for Pike/);
});

test("a reply without the plan is sent back", () => {
  assert.match(stop([...start, ...prepared, ...checked], "All the checks passed."), /the finished plan/);
});

test("a plan that leaves out a client is sent back", () => {
  const short = plan.replace(/Harlan Pike.*/, "");
  assert.match(stop([...start, ...prepared, ...checked], short), /Pike \(HH-2003\) in the finished plan/);
});

test("an agent that failed doesn't count", () => {
  const failed = user([{ type: "tool_result", tool_use_id: `fact-checker ${HARLAN}`, is_error: true, content: "API error" }]);
  assert.match(stop([...start, ...prepared, ...checked, failed], plan), /a fact-checker for Pike/);
});

test("one agent given two clients doesn't count for either", () => {
  assert.match(stop([...start, agent("client-preparer", `${PETRA} and ${HARLAN}`), ...checked], plan), /a client-preparer for Novak-Bell .*a client-preparer for Pike/);
});

test("refusals, a question about which client, and ordinary requests are left alone", () => {
  assert.equal(stop([command, answer(profile), find("Tamura")], "This client isn't in your book."), "allowed");
  const two = answer({ status: "ok", households: [{ household_id: "HH-1" }, { household_id: "HH-2" }] });
  assert.equal(stop([command, answer(profile), two], "Which one do you mean?"), "allowed");
  assert.equal(stop([...start, user("Show me Petra's full brief")], "# Pre-meeting brief"), "allowed");
});

test("while background agents work, the pause is left alone; afterwards everything is checked", () => {
  const launched = (id) => ({ type: "user", toolUseResult: { status: "async_launched", agentId: id }, message: { content: [{ type: "tool_result", content: "Launched" }] } });
  const message = (id) => ({ ...user(`Another session sent a message: <agent-message from="${id}">The brief</agent-message>`), isMeta: true });
  const notice = (id) => user(`<task-notification>\n<task-id>${id}</task-id>`);
  const working = [...start, ...prepared, launched("a1"), launched("a2"), message("a1"), notice("a1")];
  assert.equal(stop(working, "One brief is still being written."), "allowed");
  const queued = { type: "queue-operation", operation: "enqueue", content: '<agent-message from="a2">The brief</agent-message>' };
  assert.equal(stop([...working, queued], "One brief is still being written."), "allowed");
  const ready = [...working, message("a2"), notice("a2")];
  assert.match(stop(ready, "Both briefs are ready."), /a fact-checker for Pike.*the finished plan/);
  assert.equal(stop([...ready, ...checked, launched("a3"), notice("a3")], plan), "allowed");
});
