// A browser chat with Claude running the meeting-prep plugin, with the live agent view beside it.
// You sign in as one advisor at one firm, and the page follows that choice. It starts its own records server.
//   node web/chat.mjs     then open http://localhost:8791
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const REPO = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "");
const { createHandler } = await import(`${REPO}/server/http.mjs`);
const { FIRMS } = await import(`${REPO}/server/tools.mjs`);
const { readRun } = await import(`${REPO}/scripts/show_agents.mjs`);
const CRM = JSON.parse(readFileSync(`${REPO}/server/sample-data/crm.json`, "utf8"));
const ADVISORS = [...new Set(Object.values(CRM).map((h) => h.advisor_id))].sort();
const SESSIONS = join(homedir(), ".claude", "projects", REPO.replace(/[^a-zA-Z0-9]/g, "-"));
const PORT = Number(process.env.PORT ?? 8791);
const listeners = new Set();
let history = [];
let current = null; // The signed-in advisor: their records server, Claude session and what the page shows.
const emit = (event) => { history.push(event); for (const r of listeners) r.write(`data: ${JSON.stringify(event)}\n\n`); };

function signOut() {
  if (!current) return;
  const { claude, records, plugin, graph } = current;
  current = null;
  graph?.process?.kill();
  claude.kill();
  records.closeAllConnections();
  records.close();
  rmSync(plugin, { recursive: true, force: true });
  history = [];
  for (const r of listeners) r.end();
  listeners.clear();
}

// Stands in for single sign-on. The advisor's ID is fixed here, by the server, and nothing typed in the chat changes it.
async function signIn(firm, advisor) {
  signOut();
  const handle = createHandler({ advisorId: advisor, log: (entry) => console.log(JSON.stringify(entry)) });
  const records = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const answer = await handle(new Request(`http://localhost${req.url}`, { method: req.method, body: req.method === "POST" ? Buffer.concat(chunks) : undefined }));
    res.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
  });
  await new Promise((r) => records.listen(0, "127.0.0.1", r));
  // A copy of the firm's plugin that asks this advisor's records server. The repo's own files stay as they are.
  const plugin = mkdtempSync(join(tmpdir(), "signed-in-plugin-"));
  cpSync(`${REPO}/plugins/meeting-prep-${firm}`, plugin, { recursive: true });
  writeFileSync(join(plugin, ".mcp.json"), JSON.stringify({ mcpServers: { "client-records": { type: "http", url: `http://localhost:${records.address().port}/${firm}/mcp` } } }));

  // The same isolation as scripts/demo.sh.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|AI_AGENT)/.test(k)));
  Object.assign(env, { ENABLE_CLAUDEAI_MCP_SERVERS: "false", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1", CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1" });
  const session = randomUUID();
  const claude = spawn("claude", ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--include-partial-messages",
    "--model", "claude-sonnet-5-6", "--setting-sources", "", "--no-chrome", "--session-id", session, "--plugin-dir", plugin,
    "--settings", `${REPO}/scripts/demo_settings.json`, "--disallowedTools=mcp__claude-artifacts",
    `--allowedTools=Skill,mcp__plugin_meeting-prep-${firm}_client-records`], { cwd: REPO, env, stdio: ["pipe", "pipe", "inherit"] });

  const book = Object.values(CRM).filter((h) => h.advisor_id === advisor)
    .map((h) => ({ name: h.members[0].name, date: h.next_meeting.date })).sort((a, b) => a.date.localeCompare(b.date));
  const { firm_name, allowed_sources } = FIRMS[firm];
  const mine = current = { claude, records, plugin, session, me: { firm, firm_name, advisor, sources: allowed_sources, book } };
  createInterface({ input: claude.stdout }).on("line", (line) => { if (current === mine) read(line); });
  claude.on("exit", (code) => { if (current === mine) emit({ type: "done", error: `Claude stopped (${code})` }); });
}

// The function in the LangGraph version that sets the order, shown beside the live drawing of the graph.
const graphCode = () => readFileSync(`${REPO}/graph/week_graph.py`, "utf8").match(/^def build\(.*?(?=\n\ndef )/ms)[0];

// Runs graph/week_graph.py against this advisor's records server. The first call stops before the checks; the second resumes.
function runGraph(names) {
  const session = current;
  const resume = !names;
  session.graph ??= { thread: randomUUID() };
  if (!resume) session.graph = { thread: randomUUID() };
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|AI_AGENT)/.test(k)));
  Object.assign(env, { PORT: String(session.records.address().port), PYTHONUNBUFFERED: "1" });
  const args = ["run", "graph/week_graph.py", "--thread", session.graph.thread, ...(resume ? [] : ["--stop-before", "check", ...names])];
  const child = spawn("uv", args, { cwd: REPO, env, stdio: ["ignore", "pipe", "inherit"] });
  session.graph.process = child;
  const nameOf = (id) => CRM[id]?.members[0].name ?? id;
  // A name outside the book gets no agent, so it gets no node either.
  if (!resume) emit({ type: "graph", begin: names.filter((n) => session.me.book.some((c) => c.name.toLowerCase() === n.toLowerCase())) });
  else emit({ type: "graph", resume: true });
  let output = "";
  createInterface({ input: child.stdout }).on("line", (line) => {
    if (current !== session) return;
    output += `${line}\n`;
    const done = line.match(/^\s*[\d.]+s\s+(find|prepare|draft|check|fix)\s*(.*)$/);
    if (done) emit({ type: "graph", node: done[1], who: done[2] ? nameOf(done[2].trim()) : null });
  });
  child.on("close", (code) => {
    if (current !== session) return;
    if (code) return emit({ type: "done", graph: true, error: `The graph stopped (${code})` });
    if (output.includes("Stopped before check")) {
      emit({ type: "graph", paused: true });
      emit({ type: "step", text: "Stopped before the checks. Progress is saved." });
    } else {
      for (const [, id, found] of output.matchAll(/^Checker, (HH-\d+): (.*)$/gm)) emit({ type: "step", text: `Checker, ${nameOf(id)}: ${found}` });
      emit({ type: "graph", finished: true });
      emit({ type: "start" });
      emit({ type: "text", text: output.slice(output.indexOf("\n# ") + 1) });
    }
    emit({ type: "done", graph: true });
  });
}

const step = (name, input) => {
  if (name.endsWith("get_firm_profile")) return "Reading the firm’s rules";
  if (name.endsWith("find_household")) return `Looking up ${input.name}`;
  if (input.subagent_type) return `Starting a ${input.subagent_type.split(":").pop().replace("-", " ")}: ${input.description ?? ""}`;
  return null;
};
function read(line) {
  let m; try { m = JSON.parse(line); } catch { return; }
  if (m.parent_tool_use_id) return; // Agents' own work is shown in the live view.
  if (m.type === "stream_event") {
    const e = m.event;
    if (e.type === "content_block_start" && e.content_block.type === "text") emit({ type: "start" });
    if (e.type === "content_block_delta" && e.delta.type === "text_delta") emit({ type: "text", text: e.delta.text });
  }
  if (m.type === "assistant") for (const p of m.message.content) if (p.type === "tool_use" && step(p.name, p.input)) emit({ type: "step", text: step(p.name, p.input) });
  if (m.type === "result") emit({ type: "done", error: m.is_error ? String(m.result) : null });
}
process.on("SIGTERM", () => { signOut(); process.exit(); });
process.on("SIGINT", () => { signOut(); process.exit(); });

createServer(async (request, response) => {
  const send = (status, type, body) => response.writeHead(status, { "content-type": type, "cache-control": "no-store" }).end(body);
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(request.headers.host ?? "")) return send(403, "text/plain", "Local only");
  if (request.url === "/") return send(200, "text/html; charset=utf-8", readFileSync(new URL("./chat.html", import.meta.url)));
  if (request.url === "/marked.js") return send(200, "text/javascript", readFileSync(new URL("./marked.min.js", import.meta.url)));
  const json = (body) => send(200, "application/json", JSON.stringify(body));
  if (request.url === "/me") return json({ me: current?.me ?? null, graphCode: graphCode(), firms: Object.entries(FIRMS).map(([id, f]) => ({ id, name: f.firm_name })), advisors: ADVISORS });
  // Only this session's run is shown, so one advisor never sees another's.
  if (request.url === "/run") {
    const file = current && join(SESSIONS, `${current.session}.jsonl`);
    const run = file && existsSync(file) ? readRun(file) : null;
    return json(run && { ...run, earlier: false });
  }
  if (request.url === "/saved") return json(null);
  if (request.url === "/events") {
    response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" });
    for (const event of history) response.write(`data: ${JSON.stringify(event)}\n\n`);
    listeners.add(response);
    return request.on("close", () => listeners.delete(response));
  }
  if (request.method === "POST" && request.headers["content-type"] === "application/json") {
    let body = ""; for await (const part of request) body += part;
    const { text, label, firm, advisor, names } = JSON.parse(body);
    if (request.url === "/signin") {
      if (!Object.hasOwn(FIRMS, firm) || !ADVISORS.includes(advisor)) return send(400, "text/plain", "Unknown firm or advisor");
      await signIn(firm, advisor);
      return send(204, "text/plain", "");
    }
    if (request.url === "/signout") { signOut(); return send(204, "text/plain", ""); }
    if (request.url === "/graph" && current?.me.firm === "fernhollow") {
      // Typed names go to the command line as arguments, so only let plain names through. The records server refuses other advisors' clients.
      if (names && !(names.length && names.every((n) => typeof n === "string" && /^\p{L}[\p{L} .'’-]{2,60}$/u.test(n)))) return send(400, "text/plain", "Type full names, separated by commas");
      if (!names && !current.graph) return send(409, "text/plain", "Nothing to resume");
      emit({ type: "you", text: label, label });
      runGraph(names);
      return send(204, "text/plain", "");
    }
    if (request.url !== "/send" || !current) return send(409, "text/plain", "Sign in first");
    emit({ type: "you", text, label });
    current.claude.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content: text } }) + "\n");
    return send(204, "text/plain", "");
  }
  // The live view, on the same address so it can sit in a frame, with a narrower layout.
  if (request.url === "/agents") {
      let body = readFileSync(`${REPO}/scripts/show_agents.html`, "utf8");
      // An agent's answer and the lead's plan are Markdown, so show them formatted, on the full width.
      const swaps = [['make("pre", agent.end !== null && agent.end <= t ? agent.returned : "Still working")', 'md(agent.end !== null && agent.end <= t ? agent.returned : "Still working")'],
        ['make("pre", run.plan.text)', 'md(run.plan.text)'],
        ['"Waiting for /prep-week to start in the demo session."', '"Waiting for the week plan to start."'], ['<script>', '<script src="/marked.js"></script>\n<script>\nconst md = (text) => { const d = document.createElement("div"); d.className = "md"; marked.use({ renderer: { html: (k) => k.text.replace(/</g, "&lt;") } }); d.innerHTML = marked.parse(text ?? ""); return d; };'],
        ["</style>", "#saved{display:none}body{padding:16px 18px}.row{grid-template-columns:150px 1fr}h1{font-size:22px}#detail section:last-child{grid-column:1/-1}pre{max-height:170px}.md{font-size:16px;border-top:1px solid var(--line)}.md h1{font-size:21px}.md h2{font-size:18px;margin:14px 0 6px}.md h3{font-size:16px}.md table{border-collapse:collapse;width:100%}.md th,.md td{border:1px solid #c9c9c5;padding:5px 8px;text-align:left;vertical-align:top}.md th{background:#f1f1ef}</style>"]];
      for (const [from, to] of swaps) { if (!body.includes(from)) return send(500, "text/plain", `The live view changed: ${from}`); body = body.replace(from, () => to); }
      return send(200, "text/html; charset=utf-8", body);
  }
  send(404, "text/plain", "Not found");
}).listen(PORT, "127.0.0.1", () => console.log(`Open http://localhost:${PORT}`));
