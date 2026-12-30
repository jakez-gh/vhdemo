# tests: proof that the code rules hold

Run them with `node --test`.

| Item                     | What it is                                                                                                                                                                                                                                                            |
|--------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `require-brief.test.mjs` | Six tests of the stop check, three for each firm: an announcement is sent back once, and finished briefs, refusals and follow-up questions are left alone                                                                                                             |
| `server.test.mjs`        | Eight tests: the records disagree, another advisor's client is refused, tax IDs and birth dates never leave, unapproved sources are refused, two firms get different access to email, every tool is marked read-only, and even a search that is turned down is logged |
