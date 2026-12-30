// Runs before an agent reads a client's records. The first household an agent reads is the only one it can
// read. So nothing in one client's records, such as an email with instructions, can lead it to another's.
import { linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function deny(reason) {
  console.log(JSON.stringify({
    hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
  }));
}

/** Returns the one household this agent can read. The first call decides it. */
function claimed({ session_id, agent_id }, household) {
  const folder = join(tmpdir(), `meeting-prep-${process.getuid?.() ?? "user"}`);
  const safe = (text) => String(text).replace(/[^\w-]/g, "_");
  const claim = join(folder, `${safe(session_id)}-${safe(agent_id)}`);
  mkdirSync(folder, { recursive: true, mode: 0o700 });

  // An agent reads its sources at the same time. Linking a finished file lets exactly one of them claim first.
  const mine = `${claim}.${process.pid}`;
  writeFileSync(mine, household);
  try { linkSync(mine, claim); } catch (error) { if (error.code !== "EEXIST") throw error; }
  rmSync(mine);
  return readFileSync(claim, "utf8");
}

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (input.agent_id) { // Without one, this is the advisor's own conversation, not an agent.
    const household = String(input.tool_input?.household_id).trim().toUpperCase();
    const allowed = claimed(input, household);
    if (household !== allowed) deny(`This agent works on ${allowed} only. It can't read another household.`);
  }
} catch (error) { // If the check can't run, nothing is read.
  deny(`The one-client check failed, so this read was blocked: ${error.message}`);
}
