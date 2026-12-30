# evals: does the skill follow its own rules?

`tests/` checks the server, which always behaves the same way. This folder checks Claude's replies, which vary, so each request runs several times.

| Item                      | What it is                                                                                      |
|---------------------------|-------------------------------------------------------------------------------------------------|
| `RESULTS.md`              | Start here: the failure, the fix, and the results before and after                              |
| `cases.json`              | The three requests, how often each one runs, and what a brief must show                         |
| `run_evals.py`            | Sends the requests to Claude and checks each reply. Can also check saved replies without Claude |
| `results/before.*`        | Every reply before the fix (`.json`) and the check results (`.txt`)                             |
| `results/after.*`         | The same after the fix                                                                          |
| `results/version-1.1.0.*` | The latest run, after the skill lost access to the shell, file editing and the web              |
| `results/model-*.*`       | The same requests on a smaller model (Haiku) and a larger one (Opus)                            |
| `results/pilot.json`      | The first, smaller run, before one check was corrected                                          |
