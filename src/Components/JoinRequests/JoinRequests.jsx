import { Fragment, useState } from "react";
import {
  useGetAdminJoinRequestsQuery,
  useAdminRevokeJoinRequestMutation,
} from "../../Redux/services/joinRequestsApi";

/* Admin oversight — Host-Approval Join Requests.
 * Read-only list with status filter + audited override revoke. Shows real data
 * only (no demo counts). Traveller contact info is never exposed by the API. */

const STATUSES = ["all", "pending", "call_scheduled", "approved", "declined", "expired", "revoked", "withdrawn", "booked"];

// Labels for the coded answer values from the four-step Request to Join form.
const LABELS = {
  groupType: { solo: "Just me (solo)", friend: "With a friend or partner", group: "With a group" },
  groupExperience: { first_time: "First time with a new group", few_times: "Done it a few times", love: "Loves group travel" },
  travelStyle: { adventurous: "Adventurous and spontaneous", relaxed: "Relaxed and easygoing", curious: "Curious and culturally driven", mix: "A little bit of everything" },
  bookingReadiness: { ready: "Ready to book", few_days: "Within the next few days", exploring: "Still exploring options" },
};
const lbl = (group, v) => LABELS[group]?.[v] || v || "—";

const badge = (s) => {
  const map = {
    pending: "#b7791f", call_scheduled: "#2b6cb0", approved: "#2f855a", declined: "#c53030",
    expired: "#718096", revoked: "#9b2c2c", withdrawn: "#718096", booked: "#2c5282",
  };
  return {
    background: (map[s] || "#718096") + "22",
    color: map[s] || "#718096",
    padding: "2px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, textTransform: "capitalize",
  };
};

export default function JoinRequests() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(null); // request _id whose details are open
  const { data, isLoading, isError } = useGetAdminJoinRequestsQuery({ status, page, limit: 25 });
  const [revoke, { isLoading: revoking }] = useAdminRevokeJoinRequestMutation();

  const rows = data?.data || [];
  const total = data?.total || 0;

  const onRevoke = async (id) => {
    const note = window.prompt("Reason for revoking (audited):", "");
    if (note === null) return; // cancelled
    try {
      await revoke({ id, note }).unwrap();
    } catch (e) {
      alert(e?.data?.message || "Could not revoke.");
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ margin: "0 0 4px" }}>Join Requests</h2>
      <p style={{ color: "#718096", marginTop: 0 }}>
        Oversight of host-approval booking requests across all hosts. Revoke is audited.
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => { setStatus(s); setPage(1); }}
            style={{
              padding: "6px 14px", borderRadius: 8, border: "1px solid #e2e8f0", cursor: "pointer",
              background: status === s ? "#1a202c" : "#fff", color: status === s ? "#fff" : "#1a202c",
              fontSize: 13, textTransform: "capitalize",
            }}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      {isLoading && <p>Loading…</p>}
      {isError && <p style={{ color: "#c53030" }}>Couldn't load join requests.</p>}
      {!isLoading && !isError && rows.length === 0 && <p style={{ color: "#718096" }}>No {status === "all" ? "" : status} requests.</p>}

      {rows.length > 0 && (
        <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 12 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f7fafc", textAlign: "left" }}>
                <th style={{ padding: 12, width: 32 }}></th>
                <th style={{ padding: 12 }}>Trip</th>
                <th style={{ padding: 12 }}>Batch</th>
                <th style={{ padding: 12 }}>Party</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Expires</th>
                <th style={{ padding: 12 }}>Created</th>
                <th style={{ padding: 12 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Fragment key={r._id}>
                <tr style={{ borderTop: "1px solid #edf2f7", cursor: "pointer" }}
                    onClick={() => setExpanded((id) => (id === r._id ? null : r._id))}>
                  <td style={{ padding: 12, color: "#718096", fontSize: 13 }}>{expanded === r._id ? "▾" : "▸"}</td>
                  <td style={{ padding: 12, fontFamily: "monospace", fontSize: 12 }}>{r.tripId}</td>
                  <td style={{ padding: 12 }}>#{(r.batchIndex ?? 0) + 1}</td>
                  <td style={{ padding: 12 }}>{r.partySize}</td>
                  <td style={{ padding: 12 }}><span style={badge(r.status)}>{r.status.replace("_", " ")}</span></td>
                  <td style={{ padding: 12 }}>{r.expiresAt ? new Date(r.expiresAt).toLocaleString("en-IN") : "—"}</td>
                  <td style={{ padding: 12 }}>{r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                  <td style={{ padding: 12 }}>
                    {["pending", "call_scheduled", "approved"].includes(r.status) ? (
                      <button
                        disabled={revoking}
                        onClick={(e) => { e.stopPropagation(); onRevoke(r._id); }}
                        style={{ padding: "4px 12px", borderRadius: 8, border: "1px solid #fc8181", background: "#fff5f5", color: "#c53030", cursor: "pointer", fontSize: 13 }}
                      >
                        Revoke
                      </button>
                    ) : (
                      <span style={{ color: "#a0aec0" }}>—</span>
                    )}
                  </td>
                </tr>
                {expanded === r._id && (
                  <tr style={{ background: "#fbfaf8" }}>
                    <td colSpan={8} style={{ padding: "4px 16px 18px" }}>
                      <RequestDetail r={r} />
                    </td>
                  </tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > 25 && (
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 16 }}>
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={{ padding: "6px 12px" }}>Prev</button>
          <span>Page {page} · {total} total</span>
          <button disabled={page * 25 >= total} onClick={() => setPage((p) => p + 1)} style={{ padding: "6px 12px" }}>Next</button>
        </div>
      )}
    </div>
  );
}

/* Expanded traveller-introduction details for one request. Reads the answers
 * the four-step Request to Join form captured; tolerant of older requests that
 * only have the legacy fields. Traveller contact info is never in this payload. */
function RequestDetail({ r }) {
  const a = r.answers || {};
  const hasExcites = Array.isArray(a.excites) && a.excites.length > 0;
  const notesText = [a.motivation, a.extraNotes, a.experience, a.availability].filter(Boolean);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16, paddingTop: 10 }}>
      <Section title="Traveller details">
        <KV k="Traveller ID" v={r.userId} mono />
        <KV k="Current city" v={a.currentCity} />
      </Section>

      <Section title="Experience & departure">
        <KV k="Trip ID" v={r.tripId} mono />
        <KV k="Departure" v={`Batch #${(r.batchIndex ?? 0) + 1}`} />
        <KV k="Party size" v={r.partySize} />
        <KV k="Travelling as" v={lbl("groupType", a.groupType)} />
        {r.bookingOption ? <KV k="Booking option" v={r.bookingOption} /> : null}
      </Section>

      <Section title="Travel preferences">
        <KV k="Group travel before" v={lbl("groupExperience", a.groupExperience)} />
        <KV k="Travel style" v={lbl("travelStyle", a.travelStyle)} />
        <div style={{ marginTop: 6 }}>
          <div style={{ fontSize: 12, color: "#718096", marginBottom: 4 }}>Excited about</div>
          {hasExcites ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {a.excites.map((x) => (
                <span key={x} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 999, background: "#F3EDE3", color: "#8A4A2E" }}>{x}</span>
              ))}
            </div>
          ) : <span style={{ color: "#a0aec0" }}>—</span>}
        </div>
      </Section>

      <Section title="Booking readiness">
        <KV k="When ready to book" v={lbl("bookingReadiness", a.bookingReadiness)} />
      </Section>

      <Section title="Additional notes">
        {notesText.length ? (
          notesText.map((t, i) => (
            <p key={i} style={{ margin: "0 0 8px", fontSize: 13, color: "#2d3748", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{t}</p>
          ))
        ) : <span style={{ color: "#a0aec0" }}>—</span>}
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #edf2f7", borderRadius: 10, padding: 14 }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "#a0795b", marginBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
}

function KV({ k, v, mono }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "3px 0", fontSize: 13 }}>
      <span style={{ color: "#718096", flexShrink: 0 }}>{k}</span>
      <span style={{ color: "#1a202c", textAlign: "right", fontFamily: mono ? "monospace" : "inherit", fontSize: mono ? 11 : 13, wordBreak: "break-all" }}>{v || "—"}</span>
    </div>
  );
}
