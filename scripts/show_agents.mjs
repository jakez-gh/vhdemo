// Shows the agents of the latest /prep-week at work, in the browser. It only reads the session files that
// Claude Code already writes, so the plugin doesn't know about it and nothing in the demo depends on it.
//   node scripts/show_agents.mjs              open http://localhost:8788, then run /prep-week in scripts/demo.sh
//   node scripts/show_agents.mjs --save FILE  save the latest run, to show later without Claude
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "");
const SAVED = join(REPO, "demo/backups/week-run.json");
const SESSIONS = join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude"), "projects", REPO.replace(/[^a-zA-Z0-9]/g, "-"));

const parts = (entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []);
const textOf = (content) => (typeof content === "string" ? content : (content ?? []).map((p) => p.text ?? "").join("\n"));
const json = (text) => { try { return JSON.parse(text); } catch { return null; } };
const lines = (path) => readFileSync(path, "utf8").split("\n").map(json).filter((entry) => entry?.message && entry.timestamp);
const command = (entry) => entry.type === "user" && typeof entry.message.content === "string" &&
  entry.message.content.match(/^<command-message>[\s\S]*<command-name>\/?([\w-]*):?prep-week<\/command-name>/);

/** Turns one session file into what the page shows, or null if the session never ran /prep-week. Times are in seconds. */
export function readRun(path, now = Date.now()) {
  let entries = lines(path);
  const from = entries.findLastIndex(command);
  if (from < 0) return null;
  const plugin = command(entries[from])[1];
  const next = entries.findIndex((e, i) => i > from && e.type === "user" && !e.isMeta && typeof e.message.content === "string" && !e.message.content.startsWith("<task-notification>"));
  entries = entries.slice(from, next < 0 ? undefined : next);
  const began = Date.parse(entries[0].timestamp);
  const at = (entry) => Math.max(0, (Date.parse(entry.timestamp) - began) / 1000);

  const calls = new Map();
  const clients = [];
  const agents = [];
  const leadReads = []; // When the lead opened a record itself. The skill tells it not to.
  let plan = null;
  for (const entry of entries) {
    for (const part of parts(entry)) {
      if (part.type === "tool_use") calls.set(part.id, part);
      if (part.type === "tool_use" && part.name.endsWith("get_household_record")) leadReads.push(at(entry));
      if (part.type === "tool_use" && part.input.subagent_type) {
        const prompt = String(part.input.prompt);
        agents.push({ call: part.id, kind: part.input.subagent_type.split(":").pop(), household: prompt.match(/HH-\d+/)?.[0], given: prompt, start: at(entry), end: null, reads: [], returned: null });
      }
      if (part.type === "tool_result") {
        const asked = calls.get(part.tool_use_id);
        const answer = json(textOf(part.content));
        if (asked?.name.endsWith("find_household") && answer) {
          const found = answer.households?.[0];
          clients.push({ name: asked.input.name, household: found?.household_id ?? null, meeting: found?.next_meeting ?? null, found: at(entry) });
        }
        const agent = agents.find((a) => a.call === part.tool_use_id);
        if (agent && entry.toolUseResult?.status !== "async_launched") agent.end = at(entry); // Otherwise it only started.
      }
      if (part.type === "text" && entry.type === "assistant" && part.text.includes("# Week of")) plan = { end: at(entry), text: part.text };
    }
  }

  const folder = join(path.replace(/\.jsonl$/, ""), "subagents");
  for (const file of existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith(".meta.json")) : []) {
    const agent = agents.find((a) => a.call === json(readFileSync(join(folder, file), "utf8"))?.toolUseId);
    const own = join(folder, file.replace(".meta.json", ".jsonl"));
    if (!agent || !existsSync(own)) continue;
    const reads = new Map();
    for (const entry of lines(own)) {
      for (const part of parts(entry)) {
        if (part.type === "tool_use" && part.name.endsWith("get_household_record")) {
          reads.set(part.id, { ...part.input, at: at(entry), blocked: false, record: null });
        }
        if (part.type === "tool_result" && reads.has(part.tool_use_id)) {
          const read = reads.get(part.tool_use_id);
          const text = textOf(part.content);
          read.record = json(text)?.record ?? null;
          read.blocked = text.includes("can't read another household");
        }
        // Depending on its mode, Claude Code has an agent answer in plain text or through a hand-back tool.
        if (part.type === "text" && entry.type === "assistant") agent.returned = part.text;
        if (part.type === "tool_use" && part.name === "SubagentHandback") {
          agent.returned = part.input.message;
          agent.end ??= at(entry);
        }
      }
    }
    agent.reads = [...reads.values()];
  }
  for (const agent of agents) delete agent.call;
  return { plugin, began, elapsed: plan?.end ?? (now - began) / 1000, finished: Boolean(plan), clients, agents, leadReads, plan };
}

const seen = new Map(); // Finished files don't change, so each version of a file is only searched once.
function latestRun() {
  const files = existsSync(SESSIONS) ? readdirSync(SESSIONS).filter((f) => f.endsWith(".jsonl")) : [];
  let latest = null;
  for (const path of files.map((f) => join(SESSIONS, f))) {
    const { mtimeMs, size } = statSync(path);
    const known = seen.get(path);
    if (!known || known.size !== size || (known.began && Date.now() - mtimeMs < 5000)) seen.set(path, { size, began: readRun(path)?.began ?? 0 });
    const { began } = seen.get(path);
    if (began > (latest?.began ?? 0)) latest = { path, began };
  }
  return latest && readRun(latest.path);
}

if (process.argv[1] && basename(process.argv[1]) === "show_agents.mjs") {
  if (process.argv[2] === "--save") {
    const run = latestRun();
    if (!run?.finished) { console.error("There is no finished /prep-week to save. Run it in scripts/demo.sh first."); process.exit(1); }
    writeFileSync(process.argv[3] ?? SAVED, JSON.stringify(run, null, 1) + "\n");
    console.log(`Saved ${process.argv[3] ?? SAVED}`);
  } else {
    const opened = Date.now();
    const port = Number(process.env.PORT ?? 8788);
    createServer((request, response) => {
      const send = (status, type, body) => response.writeHead(status, { "content-type": type, "cache-control": "no-store", "x-started": new Date(opened).toISOString() }).end(body);
      if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(request.headers.host ?? "")) return send(403, "text/plain", "This page is only for this computer.");
      if (request.url === "/") return send(200, "text/html; charset=utf-8", readFileSync(new URL("./show_agents.html", import.meta.url)));
      if (request.url === "/saved") return send(200, "application/json", existsSync(SAVED) ? readFileSync(SAVED) : "null");
      if (request.url === "/run") {
        const run = latestRun();
        return send(200, "application/json", JSON.stringify(run && { ...run, earlier: run.began < opened }));
      }
      send(404, "text/plain", "Not found");
    }).listen(port, "127.0.0.1", () => console.log(`Open http://localhost:${port}, then run /prep-week in the demo session.`));
  }
}
