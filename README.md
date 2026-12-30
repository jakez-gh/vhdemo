# Adapting a Claude skill to a specific firm

A plan for a 30-minute technical demo: take a standard wealth management skill, change it to fit one advisory firm, and show that the result works.

**Status:** plan only. The implementation is not in this repository. All firms, people and data in the demo are fictional.

## The idea

A general-purpose skill doesn't know a firm's rules, data sources or approval process. The demo runs the standard skill and the adapted skill on the same request, so the difference is easy to see, then shows the plugin, data connection, access rules and tests behind it.

## Contents

| Document                                | What it covers                                                   |
|-----------------------------------------|------------------------------------------------------------------|
| [Requirements](docs/requirements.md)    | What the demo must show, in priority order, and how to check it  |
| [Architecture](docs/architecture.md)    | The development environment, and what is reusable or firm-specific |
| [Walkthrough](docs/walkthrough.md)      | Slides and running order for 30 minutes                          |
