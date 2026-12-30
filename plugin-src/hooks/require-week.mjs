// Runs each time Claude is about to stop. After /prep-week, it confirms that every client found had their own
// preparer, then their own checker, that none of those agents failed, and that the finished plan names every client.
// If not, Claude is sent back once with a list of what is missing. It doesn't judge what the plan says.
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.stop_hook_active) process.exit(0); // Already sent back once. Never loop.

const entries = readFileSync(input.transcript_path, "utf8").split("\n").flatMap((line) => {
  try { return [JSON.parse(line)]; } catch { return []; }
});
const parts = (entry) => (["user", "assistant"].includes(entry.type) && Array.isArray(entry.message?.content) ? entry.message.content : []);
const isNotice = (entry) => String(entry.message?.content).startsWith("<task-notification>"); // An agent finished.
const isRequest = (entry) => entry.type === "user" && !entry.isMeta && !isNotice(entry) &&
  (typeof entry.message?.content === "string" || parts(entry).some((p) => p.type === "text"));

const start = entries.findLastIndex(isRequest);
if (start < 0 || !/<command-name>\/?[\w-]*:?prep-week<\/command-name>/.test(JSON.stringify(entries[start].message))) process.exit(0);

// Agents can also run in the background. While any is still working, Claude only pauses and is woken by its answer.
const later = entries.slice(start + 1);
// An answer still in the queue hasn't reached Claude yet, so it doesn't count.
const answered = later.filter((entry) => !entry.toolUseResult && !["assistant", "queue-operation"].includes(entry.type)).map((entry) => JSON.stringify(entry)).join("\n");
const inBackground = later.filter((entry) => entry.toolUseResult?.status === "async_launched").map((entry) => entry.toolUseResult.agentId);
if (inBackground.some((id) => !answered.includes(`<agent-message from=\\"${id}`) && !answered.includes(`<task-id>${id}`))) process.exit(0);

const thisTurn = later.flatMap(parts);
// The client-records tools answer in JSON. Anything else, such as an agent's brief, is skipped.
const answers = thisTurn.filter((p) => p.type === "tool_result").flatMap((p) => {
  try { return [JSON.parse(Array.isArray(p.content) ? p.content[0].text : p.content)]; } catch { return []; }
});
const footer = answers.find((a) => a?.allowed_sources)?.brief.footer;
const failed = new Set(thisTurn.filter((p) => p.type === "tool_result" && p.is_error).map((p) => p.tool_use_id));
const agents = thisTurn.filter((p) => p.type === "tool_use" && p.input?.subagent_type && !failed.has(p.id))
  .map((p) => ({ kind: p.input.subagent_type.split(":").pop(), prompt: String(p.input.prompt) }));
const matches = answers.filter((a) => a?.households).map((a) => a.households);
const askingWhich = !agents.length && matches.some((households) => households.length > 1);
const found = matches.filter((households) => households.length === 1).flat();
if (!found.length || askingWhich) process.exit(0); // A refusal or a question back needs no agents.

const reply = input.last_assistant_message ?? "";
const finished = footer && reply.includes(footer);
const missing = [];
for (const { household_id: id, household_name: name } of found) {
  const others = found.filter((other) => other.household_id !== id);
  const last = (kind) => agents.findLastIndex((a) => a.kind === kind && a.prompt.includes(id) && !others.some((o) => a.prompt.includes(o.household_id)));
  const prepared = last("client-preparer"), checked = last("fact-checker");
  if (prepared < 0) missing.push(`a client-preparer for ${name} (${id})`);
  if (checked <= prepared) missing.push(`a fact-checker for ${name} (${id}), after its brief`);
  // "Novak-Bell" can appear in the plan as "Petra Novak", so any part of the name counts.
  if (finished && !name.split(/[^\p{L}]+/u).some((part) => part.length > 2 && reply.includes(part))) missing.push(`${name} (${id}) in the finished plan`);
}
if (!finished) missing.push("the finished plan, in the reply");

if (missing.length) {
  console.log(JSON.stringify({
    decision: "block",
    reason: `The week isn't fully prepared. Missing: ${missing.join("; ")}. Do these now, following the prep-week skill, then reply with the whole plan.`,
  }));
}
