// Three read-only tools. Every access rule is enforced here, so no prompt can talk its way around it.
import crm from "./sample-data/crm.json" with { type: "json" };
import email from "./sample-data/email.json" with { type: "json" };
import manifest from "./sample-data/manifest.json" with { type: "json" };
import planning from "./sample-data/planning.json" with { type: "json" };
import fernhollow from "./firm-profiles/fernhollow.json" with { type: "json" };
import larkmoor from "./firm-profiles/larkmoor.json" with { type: "json" };

export const FIRMS = { fernhollow, larkmoor };
const DATA = { crm, planning, email };
const RESTRICTED = new Set(manifest.restricted_fields);

// The same answer for another advisor's client and for a name that doesn't exist.
// Otherwise the reply itself would reveal who is a client of the firm.
const NOT_IN_BOOK = {
  status: "not_in_your_book",
  message: "No such household is in this advisor's book. Access is arranged through the firm's usual process.",
};

function removeRestricted(value) {
  if (Array.isArray(value)) return value.map(removeRestricted);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).filter(([field]) => !RESTRICTED.has(field)).map(([field, v]) => [field, removeRestricted(v)]),
  );
}

/** advisorId stands in for single sign-on. In production it comes from the signed-in user, never from the chat. */
export function createTools({ firm, advisorId, log }) {
  const profile = FIRMS[firm];
  const audit = (tool, outcome, household_ids = [], source) =>
    log({ time: new Date().toISOString(), advisor_id: advisorId, firm, tool, outcome, household_ids, source });

  return {
    get_firm_profile: {
      description: "Get the firm's rules, brief sections, approved sources and today's date. Call this first.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      run() {
        audit("get_firm_profile", "ok");
        return { today: manifest.as_of, ...profile };
      },
    },

    find_household: {
      description: "Find a household in the signed-in advisor's own book, by household name or member name.",
      inputSchema: {
        type: "object",
        properties: { name: { type: "string", minLength: 3 } },
        required: ["name"],
        additionalProperties: false,
      },
      run({ name }) {
        const query = String(name ?? "").trim().toLowerCase();
        if (query.length < 3) {
          audit("find_household", "invalid_request");
          return { status: "invalid_request", message: "Give at least 3 letters of the name." };
        }
        const found = Object.entries(crm).filter(([, h]) =>
          [h.household_name, ...h.members.map((m) => m.name)].some((n) => n.toLowerCase().includes(query)));
        const own = found.filter(([, h]) => h.advisor_id === advisorId);
        if (own.length === 0) {
          audit("find_household", found.length ? "refused" : "no_match", found.map(([id]) => id));
          return NOT_IN_BOOK;
        }
        audit("find_household", "ok", own.map(([id]) => id));
        return {
          status: "ok",
          households: own.map(([household_id, h]) => ({ household_id, household_name: h.household_name, next_meeting: h.next_meeting })),
        };
      },
    },

    get_household_record: {
      description: "Read one household's records from one source. Each record has a record_id and a date to cite.",
      inputSchema: {
        type: "object",
        properties: { household_id: { type: "string" }, source: { type: "string", enum: profile.allowed_sources } },
        required: ["household_id", "source"],
        additionalProperties: false,
      },
      run({ household_id, source }) {
        const exists = Object.hasOwn(crm, household_id);
        if (!exists || crm[household_id].advisor_id !== advisorId) {
          audit("get_household_record", exists ? "refused" : "no_match", exists ? [household_id] : [], source);
          return NOT_IN_BOOK;
        }
        if (!profile.allowed_sources.includes(source)) {
          audit("get_household_record", "source_not_allowed", [household_id], source);
          return { status: "source_not_allowed", allowed_sources: profile.allowed_sources };
        }
        audit("get_household_record", "ok", [household_id], source);
        const record = DATA[source][household_id];
        if (!record) return { status: "nothing_on_file", source };
        return { status: "ok", source, record: removeRestricted(record) };
      },
    },
  };
}
