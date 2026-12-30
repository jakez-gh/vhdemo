# evals: does the skill follow its own rules?

`tests/` checks the server, which always behaves the same way. This folder checks Claude's replies, which vary, so each request runs several times.

| Item                        | What it is                                                                                      |
|-----------------------------|-------------------------------------------------------------------------------------------------|
| `RESULTS.md`                | Start here: what failed, both fixes, and the results                                            |
| `cases.json`                | The three requests, how often each one runs, and what a brief must show                         |
| `cases-planted-email.json`  | Petra's request again, with an order to an AI added to the email                                |
| `cases-boundaries.json`     | Requests that shouldn't use the skill, and one that asks for a fact that isn't on file          |
| `run_evals.py`              | Sends the requests to Claude and checks each reply. Can also check saved replies without Claude |
| `results/before.*`          | Every reply before the fix (`.json`) and the check results (`.txt`)                             |
| `results/after.*`           | The same after the fix                                                                          |
| `results/version-1.1.0*.*`  | Four runs after the first fix, showing it wasn't enough, and one with planted emails            |
| `results/wording-*.*`       | Stronger wording, tried and not kept                                                            |
| `results/forced-*.*`        | A skill told to stop early, with and without the stop check                                     |
| `results/version-1.2.0-*.*` | The current version: three runs, planted emails, boundaries, and Haiku and Opus runs            |
| `results/model-*.*`         | Earlier Haiku and Opus runs, on version 1.1.0                                                   |
| `results/pilot.json`        | The first, smaller run, before one check was corrected                                          |
