# The demo in a browser

Run `node web/chat.mjs` and open <http://localhost:8791>. The [README](../README.md#run-the-demo) walks through it.

| File            | What it is                                                                                          |
|-----------------|-----------------------------------------------------------------------------------------------------|
| `chat.mjs`      | A local server: the demo sign-in, one records server per advisor, and one Claude Code session       |
| `chat.html`     | The page: the buttons, the replies and the drawing of the LangGraph run                             |
| `marked.min.js` | [marked](https://github.com/markedjs/marked) 15.0.12, MIT license, copied here to show Markdown     |

The sign-in stands in for a firm's single sign-on, so there is no password. The advisors' names are made up.
The server only answers on this machine. Don't put real client data behind it.
