// Runs the server on this computer: node server/local.mjs
// The audit log prints here, so a refused request is visible during the demo.
import { createServer } from "node:http";
import { createHandler } from "./http.mjs";
import { FIRMS } from "./tools.mjs";

const PORT = Number(process.env.PORT ?? 8787);
const handle = createHandler({ advisorId: "ADV-01", log: (entry) => console.log(JSON.stringify(entry)) });

createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const response = await handle(new Request(`http://localhost${req.url}`, { method: req.method, body: req.method === "POST" ? body : undefined }));
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
}).listen(PORT, "127.0.0.1", () => {
  for (const firm of Object.keys(FIRMS)) console.log(`Client records: http://localhost:${PORT}/${firm}/mcp`);
});
