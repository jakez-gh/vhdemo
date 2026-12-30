# sample-data: fictional client records

One file for each system the firm uses. No real client data.

| Item            | What it is                                                                                    |
|-----------------|-----------------------------------------------------------------------------------------------|
| `manifest.json` | Lists the sources, today's date for the demo, and the fields that must never leave the server |
| `crm.json`      | Client records. Says which advisor each household belongs to                                  |
| `planning.json` | The financial plan                                                                            |
| `email.json`    | The advisor's mailbox                                                                         |

- **Novak-Bell (HH-2001):** the demo household. All three sources disagree about the lake house.
- **Tamura (HH-2002):** belongs to another advisor. Used to show a refused request.
- **Pike (HH-2003), Sousa (HH-2004) and Teague (HH-2005):** the other clients in the advisor's week. Pike's retirement date and Sousa's college fund gift are in conflict. Teague has nothing in conflict.
