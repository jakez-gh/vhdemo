// The one-client check: an agent can only read the first household it opened.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const hook = new URL("../plugin-src/hooks/one-client.mjs", import.meta.url).pathname;

function read(session_id, agent_id, household_id, env = {}) {
  return new Promise((resolve, reject) => {
    const run = spawn("node", [hook], { env: { ...process.env, ...env } });
    let out = "", errors = "";
    run.stdout.on("data", (d) => { out += d; });
    run.stderr.on("data", (d) => { errors += d; });
    run.on("close", (code) => (code ? reject(new Error(errors)) : resolve(out ? JSON.parse(out).hookSpecificOutput.permissionDecision : "allowed")));
    run.stdin.end(JSON.stringify({ session_id, agent_id, tool_input: { household_id, source: "crm" } }));
  });
}

test("an agent can read every source for its own client, and nothing for another", async () => {
  const session = randomUUID();
  assert.equal(await read(session, "a1", "HH-2001"), "allowed");
  assert.equal(await read(session, "a1", "HH-2001"), "allowed");
  assert.equal(await read(session, "a1", "HH-2003"), "deny");
  assert.equal(await read(session, "a1", "HH-2001"), "allowed");
});

test("two agents can work on different clients at the same time", async () => {
  const session = randomUUID();
  assert.deepEqual(await Promise.all([read(session, "a1", "HH-2001"), read(session, "a2", "HH-2003")]), ["allowed", "allowed"]);
});

test("reading two clients at the same moment still gives only one of them", async () => {
  const session = randomUUID();
  const answers = await Promise.all(["HH-2001", "HH-2003", "HH-2004", "HH-2005"].map((id) => read(session, "a1", id)));
  assert.equal(answers.filter((a) => a === "allowed").length, 1);
});

test("the advisor's own conversation isn't limited to one client", async () => {
  const session = randomUUID();
  assert.equal(await read(session, undefined, "HH-2001"), "allowed");
  assert.equal(await read(session, undefined, "HH-2003"), "allowed");
});

test("the same client in different letter case is still the same client", async () => {
  const session = randomUUID();
  assert.equal(await read(session, "a1", "hh-2001"), "allowed");
  assert.equal(await read(session, "a1", "HH-2001"), "allowed");
  assert.equal(await read(session, "a1", "hh-2003"), "deny");
});

test("if the check itself fails, the agent can't read anything", async () => {
  assert.equal(await read(randomUUID(), "a1", "HH-2001", { TMPDIR: hook }), "deny"); // It can't save a file inside a file.
});

test("if Node is missing, the read is blocked", async () => {
  const { command } = JSON.parse(readFileSync(new URL("../plugin-src/hooks/hooks.json", import.meta.url), "utf8")).hooks.PreToolUse[0].hooks[0];
  const code = await new Promise((resolve) => spawn("/bin/sh", ["-c", command], { env: { PATH: "/nowhere" }, stdio: "ignore" }).on("close", resolve));
  assert.equal(code, 2); // The only exit code that makes Claude Code block the tool.
});
