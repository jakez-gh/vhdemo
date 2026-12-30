# scripts: checks to run by hand

| Item                   | What it is                                                                                                                                                |
|------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `demo.sh`              | Opens Claude for the demo with one firm's plugin and nothing else. Run it with `bash scripts/demo.sh fernhollow` or `larkmoor`, after starting the server |
| `install_demo.sh`      | Shows a real install from GitHub, in temporary settings, and lists what the plugin contains. Run it with `bash scripts/install_demo.sh`                   |
| `check_sample_data.py` | Confirms that the three lake house versions really disagree and that the risk profiles agree. Run it with `python3 scripts/check_sample_data.py`          |
| `ask_server.sh`        | Asks the running server for a household by name, without Claude. Run it with `bash scripts/ask_server.sh Tamura`                                          |
| `build_plugin.sh`      | Copies the tested skill into each firm's plugin. With `--check`, only confirms that every copy matches                                                    |
