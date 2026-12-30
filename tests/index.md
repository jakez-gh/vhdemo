# tests: proof that the code rules hold

Run them with `node --test`.

| Item                     | What it is                                                                                                                                                                                                                                                           |
|--------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `require-brief.test.mjs` | Six tests of the stop check, three for each firm: an announcement is sent back once, and finished briefs, refusals and follow-up questions are left alone                                                                                                            |
| `one-client.test.mjs`    | Four tests: an agent can read every source for its own client and nothing for another, even when it asks for two at once                                                                                                                                             |
| `require-week.test.mjs`  | Six tests of the week check: a client that wasn't prepared or checked, or a missing plan, is sent back once, and finished weeks are left alone                                                                                                                       |
| `show-agents.test.mjs`   | Five tests of the live view: it shows who is working, who was refused and how the run ended                                                                                                                                                                          |
| `server.test.mjs`        | Nine tests: the records disagree, another advisor's client is refused, tax IDs and birth dates never leave, unapproved sources are refused, two firms get different access to email, every tool is marked read-only, and even a search that is turned down is logged |
