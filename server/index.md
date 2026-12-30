# server: the MCP server

MCP is how Claude reaches outside data. This server is read-only, and every access rule is enforced here, not in a prompt.

| Item             | What it is                                                                                       |
|------------------|--------------------------------------------------------------------------------------------------|
| `tools.mjs`      | The three tools Claude can call, and every access rule. The most important file here             |
| `http.mjs`       | Turns MCP messages into calls to those tools, and sends back the answers                         |
| `local.mjs`      | Starts the server on this computer and prints the audit log. Run it with `node server/local.mjs` |
| `firm-profiles/` | What is different about each firm                                                                |
| `sample-data/`   | Fictional client records                                                                         |

A request goes through them in this order: `local.mjs`, `http.mjs`, `tools.mjs`, then the firm profile and the data.
