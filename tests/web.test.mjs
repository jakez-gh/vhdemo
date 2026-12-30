// The web page's server starts and serves its pages, without Claude. /agents fails if the live view it adapts has changed.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("the web page's server serves the page, the sign-in choices and the live view", async (t) => {
  const server = spawn("node", [fileURLToPath(new URL("../web/chat.mjs", import.meta.url))], { env: { ...process.env, PORT: "8797" }, stdio: ["ignore", "pipe", "inherit"] });
  t.after(() => server.kill());
  await once(server.stdout, "data");
  const get = (path) => fetch(`http://localhost:8797${path}`);
  for (const path of ["/", "/marked.js", "/agents"]) assert.equal((await get(path)).status, 200, path);
  const { me, firms, advisors, graphCode } = await (await get("/me")).json();
  assert.equal(me, null);
  assert.deepEqual(firms.map((f) => f.id).sort(), ["fernhollow", "larkmoor"]);
  assert.deepEqual(advisors, ["ADV-01", "ADV-02"]);
  assert.match(graphCode, /^def build\(/);
});
