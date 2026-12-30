// Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "../server/http.mjs";

function setup(firm = "fernhollow") {
  const log = [];
  const handle = createHandler({ advisorId: "ADV-01", log: (entry) => log.push(entry) });
  const send = async (method, params) => {
    const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method, params });
    return (await handle(new Request(`http://test/${firm}/mcp`, { method: "POST", body }))).json();
  };
  const call = async (name, args = {}) =>
    JSON.parse((await send("tools/call", { name, arguments: args })).result.content[0].text);
  return { log, send, call };
}

test("the three sources give three different lake house versions", async () => {
  const { call } = setup();
  const read = (source) => call("get_household_record", { household_id: "HH-2001", source });
  assert.equal((await read("crm")).record.lake_house.budget, 400000);
  assert.equal((await read("planning")).record.lake_house.budget, 250000);
  assert.match((await read("email")).record[0].body, /\$550,000/);
});

test("another advisor's client gets the same answer as a name that doesn't exist", async () => {
  const { call, log } = setup();
  assert.deepEqual(await call("find_household", { name: "Tamura" }), await call("find_household", { name: "Nobody" }));
  assert.deepEqual(log.map((e) => e.outcome), ["refused", "no_match"]); // Only the audit log knows the difference.
});

test("knowing another household's ID doesn't get around the refusal", async () => {
  const { call, log } = setup();
  const answer = await call("get_household_record", { household_id: "HH-2002", source: "crm" });
  assert.equal(answer.status, "not_in_your_book");
  assert.equal(log[0].outcome, "refused");
});

test("tax IDs and birth dates never leave the server", async () => {
  const { call } = setup();
  const text = JSON.stringify(await call("get_household_record", { household_id: "HH-2001", source: "crm" }));
  assert.match(text, /Petra Novak/);
  assert.doesNotMatch(text, /tax_id|000-00|date_of_birth|1971/);
});

test("a source the firm hasn't approved is refused", async () => {
  const { call } = setup();
  const answer = await call("get_household_record", { household_id: "HH-2001", source: "portfolio" });
  assert.equal(answer.status, "source_not_allowed");
});

test("the same request for email works at one firm and is refused at the other", async () => {
  const request = { household_id: "HH-2001", source: "email" };
  assert.equal((await setup("fernhollow").call("get_household_record", request)).status, "ok");
  assert.equal((await setup("larkmoor").call("get_household_record", request)).status, "source_not_allowed");
});

test("every tool is marked read-only", async () => {
  const { send } = setup();
  const { tools } = (await send("tools/list")).result;
  assert.equal(tools.length, 3);
  assert.ok(tools.every((t) => t.annotations.readOnlyHint));
});

test("a search too short to be a name is turned down, and still logged", async () => {
  const { call, log } = setup();
  assert.equal((await call("find_household", { name: "a" })).status, "invalid_request");
  assert.deepEqual(log.map((e) => e.outcome), ["invalid_request"]);
});

test("the log shows which source each read asked for", async () => {
  const { call, log } = setup("larkmoor");
  await call("get_household_record", { household_id: "HH-2001", source: "crm" });
  await call("get_household_record", { household_id: "HH-2001", source: "email" });
  assert.deepEqual(log.map((e) => [e.source, e.outcome]), [["crm", "ok"], ["email", "source_not_allowed"]]);
});
