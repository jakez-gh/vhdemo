// Runs the server on this computer: node server/local.mjs
// The audit log prints here, so a refused request is visible during the demo.
import { createServer } from "node:http";
import { createHandler } from "./http.mjs";
import { FIRMS } from "./tools.mjs";

const handle = createHandler({ advisorId: "ADV-01", log: (entry) => console.log(JSON.stringify(entry)) });
const started = new Date().toISOString(); // Lets scripts/is_current.sh tell when this needs a restart.

// Only programs on this computer may ask. A web page open in a browser always sends its own address, so it's refused.
const isLocal = (address) => /^(http:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/.test(address);

async function answer(req) {
  if (!isLocal(req.headers.host ?? "") || !isLocal(req.headers.origin ?? "localhost")) return new Response(null, { status: 403 });
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = req.method === "POST" ? Buffer.concat(chunks) : undefined;
  return handle(new Request(`http://localhost${req.url}`, { method: req.method, body }));
}

const server = createServer(async (req, res) => {
  const response = await answer(req).catch((error) => {
    console.error(error);
    return new Response(null, { status: 500 });
  });
  res.writeHead(response.status, { ...Object.fromEntries(response.headers), "x-started": started });
  res.end(await response.text());
}).listen(Number(process.env.PORT ?? 8787), "127.0.0.1", () => {
  for (const firm of Object.keys(FIRMS)) console.log(`Client records: http://localhost:${server.address().port}/${firm}/mcp`);
});
