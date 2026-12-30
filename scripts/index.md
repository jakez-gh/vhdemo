# scripts: checks to run by hand

| Item                   | What it is                                                                                                                                                                                            |
|------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `demo.sh`              | Opens Claude for the demo with one firm's plugin, without personal settings, saved notes or other connections. Run it with `bash scripts/demo.sh fernhollow` or `larkmoor`, after starting the server |
| `show_agents.mjs`      | Shows a week's agents at work in the browser, live or from a saved run. Run it with `node scripts/show_agents.mjs`, then open http://localhost:8788                                                   |
| `show_agents.html`     | The page that `show_agents.mjs` serves                                                                                                                                                                |
| `demo_settings.json`   | A hook for the demo sessions and the evals: it refuses every tool except skills, agents and the client records                                                                                        |
| `is_current.sh`        | Tells whether a running server or live view was started after its files last changed. `demo.sh` and `preflight.sh` use it                                                                             |
| `preflight.sh`         | Checks that everything the demo needs is ready, and that nothing old is still running, and says how to fix what isn't. Run it with `bash scripts/preflight.sh`                                        |
| `install_demo.sh`      | Shows a real install from GitHub, in temporary settings, and lists what the plugin contains. Run it with `bash scripts/install_demo.sh`                                                               |
| `check_sample_data.py` | Confirms that the three lake house versions really disagree and that the risk profiles agree. Run it with `python3 scripts/check_sample_data.py`                                                      |
| `ask_server.sh`        | Asks the running server for a household by name, without Claude. Run it with `bash scripts/ask_server.sh Tamura`                                                                                      |
| `build_plugin.sh`      | Builds each firm's plugin from `plugin-src/`. With `--check`, only confirms that every copy matches                                                                                                   |
