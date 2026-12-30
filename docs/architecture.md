# Architecture

## Development environment

| Part               | Purpose                                                         | Status in this demo                                                             |
|--------------------|-----------------------------------------------------------------|---------------------------------------------------------------------------------|
| Plugin marketplace | One place to find and install versioned plugins                 | Built: this repository                                                          |
| MCP connections    | Give Claude controlled access to the firm's data                | Built, with fictional data on one computer                                      |
| Agents             | Share a bigger job, each with its own limits                    | Built: a lead, client preparers and fact-checkers                               |
| Automated tests    | Show that a change works before anyone installs it              | Built: code checks run on every push. Tests of Claude's replies are run by hand |
| Build, test, demo  | Separate areas, so unfinished work never reaches a demo         | Proposed                                                                        |
| Skills registry    | A list of reusable skills that developers share                 | Proposed                                                                        |
| Knowledge sources  | Google Drive, Slack and Confluence                              | Proposed                                                                        |
| Research area      | Experiments and white papers, kept apart from installed plugins | Proposed                                                                        |
| Enterprise sign-on | The server knows which advisor is asking                        | Proposed: the demo uses one fixed advisor                                       |

The [README](../README.md#how-it-fits-together) shows how the built parts connect.

## Reusable or firm-specific

| Reusable across firms     | Specific to one firm            |
|---------------------------|---------------------------------|
| Workflow steps            | Approved data sources           |
| Checks and test structure | Firm rules and required wording |
| Plugin structure          | Output sections and order       |
| MCP tools                 | Who approves the result         |

Keeping these apart is what makes the plugin adaptable to the next firm.

## Agents that work together

`/prep-week` prepares several client meetings at once. The work is split the way a careful office would split it, so each agent has a reason to be there:

| Agent           | Why it's needed                                                     | Job                                                      | What it uses                        |
|-----------------|---------------------------------------------------------------------|----------------------------------------------------------|-------------------------------------|
| Client preparer | Each client's records are private, so one agent works on one client | Writes that client's full brief                          | The firm's rules and client records |
| Fact-checker    | Writers shouldn't check their own work                              | Compares one client's part of the draft with the records | Client records                      |
| Lead            | The advisor needs one plan, not a pile of briefs                    | Finds the clients, hands out the work, writes the plan   | The firm's rules and client search  |

- **Separate:** each preparer and checker starts with only what the lead tells it, has no other tools, and is blocked by a script from reading a second client.
- **The lead is different:** it sees every brief, because it writes the plan. Its instructions tell it not to open records itself, and the tests check that it doesn't.
- **At the same time:** the preparers run together, then the checkers run together.
- **Checked:** the agent that checks the facts isn't the one that wrote them.
- **Complete:** a script sends the lead back once if a client wasn't prepared and then checked, if an agent failed, or if the finished plan leaves a client out.

Use one agent for one client. In our tests, one agent was also just as accurate for a whole week, and cheaper with twelve clients. A team earns its extra cost when clients' records must stay apart, or when the result needs an independent check.

## Access rules

- Access is enforced where the data is served. A prompt can be talked around, but data that is never returned can't leak.
- Proposed: an agent helping with one client can see that client's data. A company-wide agent sees nothing about specific clients.
- Least privilege: each agent gets only the tools it needs, and each skill has the shell, file editing and the web taken away. In the demo sessions, a script also refuses everything except skills, agents and the record tools.
- The server logs every call that reaches it, including refused ones. In this demo the log is printed, not stored.
