# Requirements

In priority order. If time runs short, protect 1, 3, 5 and 8.

| # | Requirement                 | Done when                                                                                        |
|---|-----------------------------|--------------------------------------------------------------------------------------------------|
| 1 | A modified skill            | The standard and adapted versions run on the same request, and each change has a business reason |
| 2 | A fictional firm            | A mid-size advisory firm with one clear business problem                                         |
| 3 | A plugin around the skill   | It is installed with a visible version number, and its contents are explained                    |
| 4 | An environment architecture | One slide covers every part listed in [Architecture](architecture.md)                            |
| 5 | A live MCP call             | Claude chooses the tool, data comes back, and each fact shows its source                         |
| 6 | Data protection             | A request for another advisor's client is refused by the system, not just by the prompt          |
| 7 | Proof that it is correct    | A small test set passes, and one failure that was found and fixed is shown                       |
| 8 | Agents working together     | Several agents share one real job, and it is easy to see what each one did                       |

## 1. The modified skill

Start with a standard wealth management skill, ideally one of Anthropic's. A general skill can't be copied into a firm unchanged. Show what changed, and why, in each of these:

- Trigger description
- Steps
- Firm rules
- Output format
- Data sources

## 2. The fictional firm

The business problem: client information is spread across systems that don't talk to each other, so advisors gather it by hand before and after each meeting.

Workflows to choose from: pre-meeting preparation, post-meeting follow-up, financial planning and portfolio proposals.

## 3. The plugin

- Show the folder structure, the manifest, and what is bundled: skills, connectors and settings.
- Install it live, or show it installed with its version number.
- Separate what is reusable from what is specific to the firm.

## 7. The tests

The test set covers whether the skill:

- triggers when it should
- stays quiet when it shouldn't trigger
- gets the right data
- handles missing data without guessing

The workflow ends with a person reviewing and approving the result.

## 8. The agents

The job must split into parts that have to stay apart, and need a second reader. An advisor's week of meetings fits: each client's records must not mix with another's, and someone who didn't write the plan should check its facts.

- A lead agent plans the work, hands it out and combines the results.
- Each other agent gets one client and only the tools it needs.
- Code, not only instructions, keeps the clients apart.
- The same job is also run with one agent, and the comparison is reported honestly.

## Optional

- **More workflows:** have two or three, run one fully and only point to the others.
- **Knowledge layer:** when document search is enough, and when a semantic layer or graph is worth it.
- **Production:** versioning, deployment, logging, monitoring and rollback.

## Out of scope

- A full build of the development environment
- Real client data
- Trade recommendations
