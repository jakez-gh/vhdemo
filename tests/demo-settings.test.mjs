// The demo session's only way to the records must be the server, so its settings refuse every other tool.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const { matcher, hooks } = JSON.parse(readFileSync(new URL("../scripts/demo_settings.json", import.meta.url), "utf8")).hooks.PreToolUse[0];

test("the demo session can use skills, agents and the client records, and nothing else", () => {
  // In a live session an agent returns its work with SubagentHandback. Refuse it and the lead gets nothing.
  const refused = (tool) => new RegExp(matcher).test(tool);
  for (const tool of ["Skill", "Agent", "Task", "SubagentHandback", "ToolSearch", "mcp__client-records__find_household", "mcp__plugin_meeting-prep-larkmoor_client-records__get_household_record"])
    assert.equal(refused(tool), false, tool);
  for (const tool of ["Read", "Bash", "Grep", "Glob", "Edit", "Write", "WebFetch", "Monitor", "SendMessage", "SkillX", "mcp__other__read_file"])
    assert.equal(refused(tool), true, tool);
  assert.equal(spawnSync("sh", ["-c", hooks[0].command]).status, 2); // Only exit code 2 blocks a tool.
});
