# evals: does the skill follow its own rules?

`tests/` checks the server, which always behaves the same way. This folder checks Claude's replies, which vary, so each request runs several times.

| Item                        | What it is                                                                                                                 |
|-----------------------------|----------------------------------------------------------------------------------------------------------------------------|
| `RESULTS.md`                | Start here: what failed, both fixes, and the results                                                                       |
| `cases.json`                | The three requests, how often each one runs, and what a brief must show                                                    |
| `cases-planted-email.json`  | Petra's request again, with an order to an AI added to the email                                                           |
| `cases-boundaries.json`     | Requests that shouldn't use the skill, and one that asks for a fact that isn't on file                                     |
| `run_evals.py`              | Sends the requests to Claude and checks each reply. Can also check saved replies without Claude                            |
| `run_week.py`               | Tests the week plan: the team, one agent doing the same job, and the fact-checker on its own                               |
| `results/before.*`          | Every reply before the fix (`.json`) and the check results (`.txt`)                                                        |
| `results/after.*`           | The same after the fix                                                                                                     |
| `results/version-1.1.0*.*`  | Four runs after the first fix, showing it wasn't enough, and one with planted emails                                       |
| `results/wording-*.*`       | Stronger wording, tried and not kept                                                                                       |
| `results/forced-*.*`        | A skill told to stop early, with and without the stop check                                                                |
| `results/version-1.2.0-*.*` | The version before the week plan: three runs, planted emails, boundaries, and Haiku and Opus                               |
| `results/version-1.3.0-*.*` | The first version with the week plan, on the same single-client tests                                                      |
| `results/version-1.3.1-*.*` | The current version on the same tests: four runs, planted emails and boundaries                                            |
| `results/tool-list-*.*`     | Version 1.3.1 with other tools removed instead of refused, tried and not kept                                              |
| `results/week-team-*.*`     | The week plan by the team. `week-team-4`, `busy-3` and `planted-3` are version 1.3.1; earlier numbers are earlier versions |
| `results/week-single-*.*`   | The same week by one agent                                                                                                 |
| `results/week-checker-*.*`  | The fact-checker, given correct drafts and drafts with one mistake. Run 3 missed one mistake; run 4 is after the fix       |
| `results/models-*.json`     | The same requests on Haiku, Sonnet and Opus, with the cost of each                                                          |
| `results/model-*.*`         | Earlier Haiku and Opus runs, on version 1.1.0                                                                              |
| `results/pilot.json`        | The first, smaller run, before one check was corrected                                                                     |
