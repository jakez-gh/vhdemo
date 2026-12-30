// Runs before an agent reads a client's records, in the LangGraph version. The graph says which household
// the agent works on, so any other is refused.
import { readFileSync } from "node:fs";

function deny(reason) {
  console.log(JSON.stringify({
    hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
  }));
}

try {
  const household = String(JSON.parse(readFileSync(0, "utf8")).tool_input?.household_id).trim().toUpperCase();
  const allowed = process.env.HOUSEHOLD;
  if (!allowed || household !== allowed) deny(`This agent works on ${allowed} only. It can't read another household.`);
} catch (error) { // If the check can't run, nothing is read.
  deny(`The one-client check failed, so this read was blocked: ${error.message}`);
}
