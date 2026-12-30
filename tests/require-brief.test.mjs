// The stop check: Claude can't finish with only an announcement of the brief.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createTools } from "../server/tools.mjs";

const hook = new URL("../plugin-src/hooks/require-brief.mjs", import.meta.url).pathname;
const user = (content) => ({ type: "user", message: { content } });
const call = (name, input = {}) => ({ type: "assistant", message: { content: [{ type: "tool_use", name, input }] } });
const skill = call("Skill", { skill: "meeting-prep:pre-meeting-brief" });
const record = call("mcp__client-records__get_household_record", { source: "crm" });

function profileOf(firm) {
  const profile = createTools({ firm, advisorId: "ADV-01", log() {} }).get_firm_profile.run();
  return { profile, result: user([{ type: "tool_result", content: [{ type: "text", text: JSON.stringify(profile) }] }]) };
}

function stop(transcript, reply, extra = {}) {
  const path = join(mkdtempSync(join(tmpdir(), "stop-")), "transcript.jsonl");
  writeFileSync(path, transcript.map((e) => JSON.stringify(e)).join("\n"));
  const run = spawnSync("node", [hook], { encoding: "utf8", input: JSON.stringify({ transcript_path: path, last_assistant_message: reply, ...extra }) });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout ? JSON.parse(run.stdout).decision : "allowed";
}

for (const firm of ["fernhollow", "larkmoor"]) {
  const { profile, result } = profileOf(firm);
  const turn = [user("Prep me for my meeting with Petra"), skill, result, record];

  test(`${firm}: an announcement without the brief is sent back, once`, () => {
    assert.equal(stop(turn, "Writing the brief now."), "block");
    assert.equal(stop(turn, "Writing the brief now.", { stop_hook_active: true }), "allowed");
  });
  test(`${firm}: the check also runs when the advisor types the skill's name`, () => {
    const typed = user("<command-message>x:pre-meeting-brief</command-message>\n<command-name>/x:pre-meeting-brief</command-name>\n<command-args>Petra</command-args>");
    assert.equal(stop([typed, result, record], "Writing the brief now."), "block");
  });
  test(`${firm}: a finished brief is left alone`, () => {
    assert.equal(stop(turn, `# Brief\n\n${profile.brief.footer}`), "allowed");
  });
  test(`${firm}: refusals and follow-up questions are left alone`, () => {
    assert.equal(stop([turn[0], skill, result], "This client isn't in your book."), "allowed");
    assert.equal(stop([...turn, user("When is the meeting?"), record], "January 12."), "allowed");
  });
}
