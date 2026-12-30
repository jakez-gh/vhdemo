"""Check the sample data, then show where the Novak-Bell records disagree."""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "server/sample-data"
crm, planning, email = (json.loads((DATA / f"{name}.json").read_text()) for name in ("crm", "planning", "email"))
c, p, e = crm["HH-2001"], planning["HH-2001"], email["HH-2001"][0]

assert c["risk_profile"] == p["risk_profile"], "Risk profile should agree: it proves the skill doesn't flag everything"
assert c["lake_house"] != p["lake_house"], "The CRM and the plan should disagree about the lake house"
# The email is free text, so the skill has to read it. Here we only check that the text is there.
assert "$550,000" in e["body"] and "May 2027" in e["body"], "The email should give a third budget and date"
# The other clients of the week: Pike disagrees between two records, Sousa between three, Teague not at all.
assert crm["HH-2003"]["retirement"] != planning["HH-2003"]["retirement"], "The Pike records should disagree about retirement"
assert "$20,000" in email["HH-2004"][0]["body"] and "$20,000" not in json.dumps([crm["HH-2004"], planning["HH-2004"]]), "Only the Sousa email should say $20,000"
assert "$" not in json.dumps(email.get("HH-2005", [])), "Nothing should be in conflict for Teague"
assert all(m["tax_id"].startswith("000-") for h in crm.values() for m in h["members"]), "Tax IDs must be invalid test values"

print("Lake house, three versions:")
for record, date in ((c, c["last_updated"]), (p, p["last_updated"])):
    print(f"  {record['record_id']:<13} {date}  ${record['lake_house']['budget']:,}  {record['lake_house']['target_date']}")
print(f"  {e['record_id']:<13} {e['date']}  {e['body']}")
print("OK")
