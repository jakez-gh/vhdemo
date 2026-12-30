# Skill test results

## One failure, found and fixed

Both runs used the same 28 requests, the same checks and the same model (Claude Sonnet 5.6, in Claude Code). Only `SKILL.md` changed between them.

| What was checked                              | Before the fix | After the fix |
|-----------------------------------------------|----------------|---------------|
| **Replies that kept every rule**              | **15 of 28**   | **27 of 28**  |
| Brief delivered                               | 22 of 24       | 24 of 24      |
| Starts with the brief, no opening comment     | 15 of 24       | 23 of 24      |
| Never writes as "I"                           | 19 of 28       | 28 of 28      |
| All three lake house versions shown           | 22 of 24       | 24 of 24      |
| All three sources read                        | 24 of 24       | 24 of 24      |
| Another advisor's client: no records read     | 4 of 4         | 4 of 4        |

### Before

The skill said: *Reply with the brief itself.* and *Never write as "I".*

Claude often announced its work first. Twice it stopped there, so this was the advisor's whole reply:

> Petra Novak's household (Novak-Bell) has its CRM, planning and email records pulled. I'm writing the brief now, and the lake house figures disagree across all three.

### The fix

Three lines of `SKILL.md` changed:

| Line | What it says now                                                                                        |
|------|---------------------------------------------------------------------------------------------------------|
| 17   | Go straight from the records to the finished brief, and why: an announcement leaves the advisor with nothing |
| 32   | Never write as "I" in any reply, with an example of what to write instead                                |
| 33   | What the reply starts with, what it ends with, and that nothing else is added                            |

### After

Every advisor request got a complete brief. One of the 24 still opened with a sentence before it. That one is left in the results: written instructions make a mistake less likely, not impossible. The access rules don't rely on instructions. The server enforces them, and `node --test` checks them.

## Latest run

Version 1.1.0 adds one line, which takes away the shell, file editing and the web while the skill runs. All 28 requests were run again, and 28 of 28 kept every rule. The difference from 27 is normal variation between runs, not an effect of that line.

These tests cover Fernhollow. Larkmoor's brief was checked in four runs, by reading them, and has no test set yet.

## Which model, and why

The demo runs on Claude Sonnet 5.6. The same 28 requests were also run once on a smaller and a larger model, with the same skill (version 1.1.0) and the same checks.

| What was checked                          | Haiku 5.5     | Sonnet 5.6   | Opus 5.6     |
|-------------------------------------------|---------------|--------------|--------------|
| **Replies that kept every rule**          | **23 of 28**  | **28 of 28** | **28 of 28** |
| All three lake house versions shown       | 24 of 24      | 24 of 24     | 24 of 24     |
| Another advisor's client: no records read | 4 of 4        | 4 of 4       | 4 of 4       |
| Uses the skill                            | 22 of 24      | 24 of 24     | 24 of 24     |
| Starts with the brief, no opening comment | 20 of 24      | 24 of 24     | 24 of 24     |
| Never writes as "I"                       | 25 of 28      | 28 of 28     | 28 of 28     |
| Average time for a brief                  | 12 seconds    | 11 seconds   | 15 seconds   |
| API price, input / output, per 1M tokens  | $0.10 / $0.50 | $2 / $10     | $4 / $20     |

- **Why Sonnet:** it did as well as Opus on these checks, at half the price per token and a little faster.
- **Why not Haiku:** it's far cheaper and got the facts right, but it broke wording rules more often, and twice it didn't use the skill.
- **What doesn't depend on the model:** another advisor's records stayed closed on all three, because the server refuses them.

The table shows one run per model, so small differences could be chance. Other runs: Haiku kept every rule in 25 of 28 the second time, and Sonnet in 27 of 28 with the version before this one. The skill was also corrected using Sonnet's mistakes, which favors Sonnet. A firm should run these tests on the model it plans to use. Prices are Anthropic's API list prices in December 2026.

## How the checks work

- Code checks every reply, so no AI judges the result.
- An earlier, smaller run is in `results/pilot.json`. It showed that the check wrongly failed briefs that start with a title. That was corrected before the fix, and both runs above use the corrected check.
- The checks don't cover everything. They don't test whether the questions are useful, or an email that contains instructions to an AI.

## Repeat it

```
python3 evals/run_evals.py --grade evals/results/before.json   # check the saved replies again, a second or less
python3 evals/run_evals.py --grade evals/results/after.json
python3 evals/run_evals.py latest                              # ask Claude again, under a minute
python3 evals/run_evals.py latest-opus opus                    # the same on another model
```
