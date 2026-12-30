// Runs each time Claude is about to stop. If the skill read a client's records but the reply
// isn't a finished brief, Claude is sent back once to write it. It can't change what the brief says.
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.stop_hook_active) process.exit(0); // Already sent back once. Never loop.

const entries = readFileSync(input.transcript_path, "utf8").split("\n").flatMap((line) => {
  try { return [JSON.parse(line)]; } catch { return []; }
});
const parts = (entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []);
const isRequest = (entry) => entry.type === "user" && !entry.isMeta &&
  (typeof entry.message?.content === "string" || parts(entry).some((p) => p.type === "text"));

const start = entries.findLastIndex(isRequest);
const thisTurn = entries.slice(start + 1);
const calls = thisTurn.flatMap(parts).filter((p) => p.type === "tool_use");
const typed = /<command-name>\/?[\w-]*:?pre-meeting-brief<\/command-name>/.test(JSON.stringify(entries[start]?.message ?? "")); // The advisor can also type its name.
const usedSkill = typed || calls.some((c) => c.name === "Skill" && String(c.input?.skill).endsWith("pre-meeting-brief"));
const readRecords = calls.some((c) => c.name.endsWith("get_household_record"));

// Every finished brief ends with the firm's footer, which came from the firm's profile.
const footers = [...JSON.stringify(entries).matchAll(/\\+"footer\\+":\\+"(.*?)\\+"/g)].map((m) => m[1]);
const finished = footers.some((footer) => (input.last_assistant_message ?? "").includes(footer));

if (usedSkill && readRecords && footers.length && !finished) {
  console.log(JSON.stringify({
    decision: "block",
    reason: "The advisor hasn't received the brief yet. Write the whole brief now, following the pre-meeting-brief skill. Start with its first heading.",
  }));
}
