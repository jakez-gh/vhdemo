# Walkthrough

## Slides

1. **Problem and result:** the firm, the problem, and what changes for the advisor
2. **Environment architecture:** the parts in [Architecture](architecture.md)
3. **What was modified and why:** standard version, firm version, and how it was tested

## Running order

| Minutes | Content                                                             |
|---------|---------------------------------------------------------------------|
| 0-2     | Introduction                                                        |
| 2-6     | Slides                                                              |
| 6-10    | Plugin structure and installation                                   |
| 10-18   | Skill before and after, run live with the MCP call                  |
| 18-22   | Refused request, tests and human approval                           |
| 22-30   | Questions                                                           |

## Showing the failure and the fix (minutes 18-22)

1. **Show it failing:** `python3 evals/run_evals.py --grade evals/results/before.json`. 15 of 28 replies kept every rule.
2. **Show what the advisor saw:** the quoted reply in [the results](../evals/RESULTS.md). It says the brief is being written, and there is no brief.
3. **Show the fix:** lines 16, 31 and 32 of `SKILL.md`.
4. **Show it fixed:** `python3 evals/run_evals.py --grade evals/results/after.json`. 27 of 28.
5. **Say why it isn't 28:** instructions lower the chance of a mistake. Anything that must never happen is enforced in the server.

These commands check saved replies, so they work without Claude or a connection.

## Questions to be ready for

- How were these skills created?
- How would this change for a different firm?

## Before presenting

- [ ] The installed plugin matches the latest version
- [ ] The MCP server responds
- [ ] The tests pass
- [ ] Saved results are ready in case the live demo fails
- [ ] One full practice run is done
