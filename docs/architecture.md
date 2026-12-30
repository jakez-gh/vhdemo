# Architecture

## Development environment

| Part               | Purpose                                                          |
|--------------------|------------------------------------------------------------------|
| Build, test, demo  | Separate areas, so unfinished work never reaches a demo          |
| Plugin marketplace | One place to find and install versioned plugins                  |
| Skills registry    | A list of reusable skills that developers share                  |
| MCP connections    | Give Claude controlled access to the firm's data                 |
| Knowledge sources  | Google Drive, Slack and Confluence                               |
| Research area      | Experiments and white papers, kept apart from installed plugins  |

On the slide, mark each part as built, tested or proposed.

## Reusable or firm-specific

| Reusable across firms             | Specific to one firm                       |
|-----------------------------------|--------------------------------------------|
| Workflow steps                    | Approved data sources                      |
| Checks and test structure         | Firm rules and required wording            |
| Plugin structure                  | Output sections and order                  |
| MCP tools                         | Who approves the result                    |

Keeping these apart is what makes the plugin adaptable to the next firm.

## Access rules

- Access is enforced where the data is served. A prompt can be talked around, but data that is never returned can't leak.
- An agent helping with one client can see that client's data. A company-wide agent sees nothing about specific clients.
- Least privilege: each skill gets only the tools it needs.
- An audit log records every request, including refused ones.
