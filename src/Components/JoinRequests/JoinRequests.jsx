import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  useGetAdminJoinRequestsQuery,
  useAdminApproveJoinRequestMutation,
  useAdminDeclineJoinRequestMutation,
  useAdminRevokeJoinRequestMutation,
  useAdminScheduleCallJoinRequestMutation,
} from "../../Redux/services/joinRequestsApi";

/* Admin oversight — Host-Approval Join Requests.
 * Shows trip title, traveller name + contact details, host name, status, and
 * full traveller-intro answers (in a detail dialog). Revoke is audited. */

const BRAND = "#CD482A";
const STATUSES = ["all", "pending", "call_scheduled", "approved", "declined", "expired", "revoked", "withdrawn", "booked"];

const STATUS_STYLE = {
  pending: { bg: "#FEF3C7", color: "#92400E" },
  call_scheduled: { bg: "#DBEAFE", color: "#1E40AF" },
  approved: { bg: "#DCFCE7", color: "#166534" },
  declined: { bg: "#FEE2E2", color: "#991B1B" },
  expired: { bg: "#F3F4F6", color: "#374151" },
  revoked: { bg: "#FEE2E2", color: "#7F1D1D" },
  withdrawn: { bg: "#F3F4F6", color: "#374151" },
  booked: { bg: "#E0E7FF", color: "#3730A3" },
};

const GROUP_TYPE_LABEL = {
  solo: "Just me (solo)",
  friend: "With a friend or partner",
  group: "With a group",
};

const GROUP_EXP_LABEL = {
  first_time: "First time travelling with a group",
  few_times: "Has done it a few times",
  love: "Loves group travel",
};

const READINESS_LABEL = {
  ready: "Ready to book",
  few_days: "Within the next few days",
  exploring: "Still exploring options",
};

const TRAVEL_STYLE_LABEL = {
  adventurous: "Adventurous and spontaneous",
  relaxed: "Relaxed and easygoing",
  curious: "Curious and culturally driven",
  mix: "A little bit of everything",
};

const fmtLabel = (s) => String(s || "").replace(/_/g, " ");
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN") : "—");
const fmtDateTime = (d) => (d ? new Date(d).toLocaleString("en-IN") : "—");

function StatusChip({ status }) {
  const st = STATUS_STYLE[status] || { bg: "#F3F4F6", color: "#374151" };
  return (
    <Chip
      size="small"
      label={fmtLabel(status)}
      sx={{
        backgroundColor: st.bg,
        color: st.color,
        fontWeight: 600,
        fontSize: 12,
        textTransform: "capitalize",
      }}
    />
  );
}

function DetailRow({ label, value }) {
  if (!value) return null;
  return (
    <Box sx={{ py: 0.75 }}>
      <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.03em" }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 14, color: "#111827", mt: 0.25, whiteSpace: "pre-wrap" }}>
        {value}
      </Typography>
    </Box>
  );
}

export default function JoinRequests() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const { data, isLoading, isError, refetch } = useGetAdminJoinRequestsQuery({ status, page, limit: 25 });
  const [approve, { isLoading: approving }] = useAdminApproveJoinRequestMutation();
  const [decline, { isLoading: declining }] = useAdminDeclineJoinRequestMutation();
  const [revoke, { isLoading: revoking }] = useAdminRevokeJoinRequestMutation();
  const [scheduleCall, { isLoading: scheduling }] = useAdminScheduleCallJoinRequestMutation();
  const acting = approving || declining || revoking || scheduling;

  const rows = data?.data || [];
  const total = data?.total || 0;

  const onApprove = async (id) => {
    const note = window.prompt("Optional note for approving (audited):", "");
    if (note === null) return;
    try {
      await approve({ id, note }).unwrap();
      if (selected?._id === id) setSelected(null);
    } catch (e) {
      alert(e?.data?.message || "Could not approve.");
    }
  };

  const onDecline = async (id) => {
    const note = window.prompt("Reason for declining (optional, audited):", "");
    if (note === null) return;
    try {
      await decline({ id, note }).unwrap();
      if (selected?._id === id) setSelected(null);
    } catch (e) {
      alert(e?.data?.message || "Could not decline.");
    }
  };

  const onScheduleCall = async (id) => {
    const note = window.prompt("Call date/time or note (optional, audited):", "");
    if (note === null) return;
    try {
      await scheduleCall({ id, note }).unwrap();
      if (selected?._id === id) setSelected(null);
    } catch (e) {
      alert(e?.data?.message || "Could not mark the call as scheduled.");
    }
  };

  const onRevoke = async (id) => {
    const note = window.prompt("Reason for revoking (audited):", "");
    if (note === null) return; // cancelled
    try {
      await revoke({ id, note }).unwrap();
      if (selected?._id === id) setSelected(null);
    } catch (e) {
      alert(e?.data?.message || "Could not revoke.");
    }
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "xl", mx: "auto", p: { xs: 1.5, md: 3 } }}>
      <Typography sx={{ fontSize: 22, fontWeight: 700, color: "#111827", mb: 0.5 }}>
        Join Requests
      </Typography>
      <Typography sx={{ fontSize: 13.5, color: "#6B7280", mb: 2 }}>
        Approve, decline or revoke Request to Join requests for every trip. Approving lets that traveller book for 48 hours. Every action is audited.
      </Typography>

      {/* Status filter pills */}
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 2.5 }}>
        {STATUSES.map((s) => {
          const active = status === s;
          return (
            <Button
              key={s}
              size="small"
              variant={active ? "contained" : "outlined"}
              onClick={() => { setStatus(s); setPage(1); }}
              sx={{
                textTransform: "capitalize",
                borderRadius: "999px",
                fontSize: 12.5,
                fontWeight: 600,
                px: 1.75,
                borderColor: active ? BRAND : "#D1D5DB",
                backgroundColor: active ? BRAND : "#FFFFFF",
                color: active ? "#FFFFFF" : "#374151",
                "&:hover": {
                  borderColor: BRAND,
                  backgroundColor: active ? "#B53B20" : "#FDF3EE",
                },
              }}
            >
              {fmtLabel(s)}
            </Button>
          );
        })}
      </Stack>

      {isLoading && (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <CircularProgress />
        </Box>
      )}

      {isError && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={<Button color="inherit" size="small" onClick={refetch}>Retry</Button>}
        >
          Couldn&apos;t load join requests.
        </Alert>
      )}

      {!isLoading && !isError && rows.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
          <Typography sx={{ color: "#6B7280", fontSize: 14 }}>
            No {status === "all" ? "" : `${fmtLabel(status)} `}requests yet.
          </Typography>
        </Paper>
      )}

      {rows.length > 0 && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, borderColor: "#E5E7EB" }}>
          <Table size="small" sx={{ minWidth: 860 }}>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Trip</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Traveller</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Contact</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Host</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Batch / Party</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Created</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#374151", py: 1.5 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => {
                const tName = r.traveller?.name || "Traveller";
                const tEmail = r.traveller?.email || "";
                const tPhone = r.traveller?.phone || "";
                const tripLabel = r.tripTitle || r.tripSlug || r.tripId;
                const canDecide = ["pending", "call_scheduled"].includes(r.status);
                const canScheduleCall = r.status === "pending";
                const canRevoke = ["pending", "call_scheduled", "approved"].includes(r.status);

                return (
                  <TableRow key={r._id} hover>
                    <TableCell sx={{ maxWidth: 220 }}>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#111827" }}>
                        {tripLabel}
                      </Typography>
                      {r.tripTitle && (
                        <Typography sx={{ fontSize: 11.5, color: "#6B7280" }}>
                          {r.tripSlug || r.tripId}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#111827" }}>
                        {tName}
                      </Typography>
                      {r.answers?.currentCity && (
                        <Typography sx={{ fontSize: 12, color: "#6B7280" }}>
                          {r.answers.currentCity}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 12.5, color: "#111827" }}>
                        {tEmail || "—"}
                      </Typography>
                      {tPhone && (
                        <Typography sx={{ fontSize: 12, color: "#6B7280" }}>
                          {tPhone}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, color: "#111827" }}>
                        {r.hostName || "—"}
                      </Typography>
                      {r.hostHasDashboardAccess === false && (
                        <Chip
                          size="small"
                          label="Admin managed"
                          variant="outlined"
                          sx={{ mt: 0.4, fontSize: 10.5, height: 20, color: "#6B7280", borderColor: "#D1D5DB" }}
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, color: "#111827" }}>
                        Batch #{(r.batchIndex ?? 0) + 1} · {r.partySize || 1} {r.partySize === 1 ? "person" : "people"}
                      </Typography>
                      {r.bookingOption && (
                        <Typography sx={{ fontSize: 11.5, color: "#6B7280" }}>
                          {r.bookingOption}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusChip status={r.status} />
                      {r.expiresAt && (
                        <Typography sx={{ fontSize: 11, color: "#6B7280", mt: 0.5 }}>
                          Exp: {fmtDateTime(r.expiresAt)}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 12.5, color: "#374151" }}>
                        {fmtDate(r.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.75} alignItems="center" useFlexGap flexWrap="wrap">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setSelected(r)}
                          sx={{
                            textTransform: "none",
                            fontSize: 12,
                            borderColor: "#D1D5DB",
                            color: "#111827",
                            "&:hover": { borderColor: BRAND, color: BRAND, backgroundColor: "#FDF3EE" },
                          }}
                        >
                          Answers
                        </Button>
                        {canScheduleCall && (
                          <Button
                            size="small"
                            variant="outlined"
                            disabled={acting}
                            onClick={() => onScheduleCall(r._id)}
                            sx={{ textTransform: "none", fontSize: 12, borderColor: "#D1D5DB", color: "#111827" }}
                          >
                            Call scheduled
                          </Button>
                        )}
                        {canDecide && (
                          <>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              disabled={acting}
                              onClick={() => onApprove(r._id)}
                              sx={{ textTransform: "none", fontSize: 12 }}
                            >
                              Approve
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="warning"
                              disabled={acting}
                              onClick={() => onDecline(r._id)}
                              sx={{ textTransform: "none", fontSize: 12 }}
                            >
                              Decline
                            </Button>
                          </>
                        )}
                        {canRevoke && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            disabled={acting}
                            onClick={() => onRevoke(r._id)}
                            sx={{ textTransform: "none", fontSize: 12 }}
                          >
                            Revoke
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {total > 25 && (
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
          <Button size="small" variant="outlined" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </Button>
          <Typography sx={{ fontSize: 13, color: "#374151" }}>
            Page {page} · {total} total
          </Typography>
          <Button size="small" variant="outlined" disabled={page * 25 >= total} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </Stack>
      )}

      {/* Traveller answers & request details dialog */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2.5 } }}
      >
        {selected && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
                <Box>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: BRAND, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Join Request Details
                  </Typography>
                  <Typography sx={{ fontSize: 19, fontWeight: 700, color: "#111827", mt: 0.25 }}>
                    {selected.tripTitle || selected.tripSlug || selected.tripId}
                  </Typography>
                </Box>
                <StatusChip status={selected.status} />
              </Stack>
            </DialogTitle>
            <DialogContent dividers sx={{ backgroundColor: "#FFFFFF" }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#111827", mb: 1 }}>
                Traveller
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <DetailRow label="Name" value={selected.traveller?.name || "—"} />
                  <DetailRow label="Email" value={selected.traveller?.email || "—"} />
                  <DetailRow label="Phone" value={selected.traveller?.phone || "—"} />
                  <DetailRow label="Current city" value={selected.answers?.currentCity} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <DetailRow label="Host" value={selected.hostName || "—"} />
                  <DetailRow label="Batch" value={`Batch #${(selected.batchIndex ?? 0) + 1}`} />
                  <DetailRow label="Party size" value={`${selected.partySize || 1}`} />
                  <DetailRow label="Submitted" value={fmtDateTime(selected.createdAt)} />
                  {selected.expiresAt && <DetailRow label="Expires" value={fmtDateTime(selected.expiresAt)} />}
                </Box>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#111827", mb: 1 }}>
                Traveller&apos;s Answers
              </Typography>
              <DetailRow
                label="Who's joining"
                value={GROUP_TYPE_LABEL[selected.answers?.groupType] || selected.answers?.groupType}
              />
              <DetailRow
                label="Group travel experience"
                value={GROUP_EXP_LABEL[selected.answers?.groupExperience] || selected.answers?.groupExperience}
              />
              {Array.isArray(selected.answers?.excites) && selected.answers.excites.length > 0 && (
                <Box sx={{ py: 0.75 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.03em", mb: 0.75 }}>
                    What excites them
                  </Typography>
                  <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                    {selected.answers.excites.map((tag) => (
                      <Chip
                        key={tag}
                        size="small"
                        label={tag}
                        sx={{ backgroundColor: "#FDF3EE", color: BRAND, fontWeight: 500, fontSize: 12 }}
                      />
                    ))}
                  </Stack>
                </Box>
              )}
              <DetailRow
                label="Travel style"
                value={TRAVEL_STYLE_LABEL[selected.answers?.travelStyle] || selected.answers?.travelStyle}
              />
              <DetailRow
                label="Booking readiness"
                value={READINESS_LABEL[selected.answers?.bookingReadiness] || selected.answers?.bookingReadiness}
              />
              <DetailRow label="Motivation" value={selected.answers?.motivation} />
              <DetailRow label="Previous experience" value={selected.answers?.experience} />
              <DetailRow label="Availability" value={selected.answers?.availability} />
              <DetailRow label="Extra notes" value={selected.answers?.extraNotes} />

              {!selected.answers?.groupType &&
                !selected.answers?.groupExperience &&
                !(selected.answers?.excites || []).length &&
                !selected.answers?.travelStyle &&
                !selected.answers?.bookingReadiness &&
                !selected.answers?.motivation &&
                !selected.answers?.experience &&
                !selected.answers?.availability &&
                !selected.answers?.extraNotes && (
                  <Typography sx={{ fontSize: 13, color: "#6B7280", py: 1 }}>
                    No optional answers were submitted with this request.
                  </Typography>
                )}

              {Array.isArray(selected.audit) && selected.audit.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#111827", mb: 1 }}>
                    Activity Log
                  </Typography>
                  <Stack spacing={0.75}>
                    {selected.audit.map((a, idx) => (
                      <Typography key={`${a.at || idx}-${idx}`} sx={{ fontSize: 12.5, color: "#374151" }}>
                        <strong>{fmtLabel(a.action)}</strong> by {a.actorType} · {fmtDateTime(a.at)}
                        {a.note ? ` — ${a.note}` : ""}
                      </Typography>
                    ))}
                  </Stack>
                </>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 1.5, gap: 1, flexWrap: "wrap" }}>
              {selected.status === "pending" && (
                <Button
                  variant="outlined"
                  disabled={acting}
                  onClick={() => onScheduleCall(selected._id)}
                  sx={{ textTransform: "none", borderColor: "#D1D5DB", color: "#111827" }}
                >
                  Call scheduled
                </Button>
              )}
              {["pending", "call_scheduled"].includes(selected.status) && (
                  <>
                    <Button
                      color="success"
                      variant="contained"
                      disabled={acting}
                      onClick={() => onApprove(selected._id)}
                      sx={{ textTransform: "none" }}
                    >
                      Approve
                    </Button>
                    <Button
                      color="warning"
                      variant="outlined"
                      disabled={acting}
                      onClick={() => onDecline(selected._id)}
                      sx={{ textTransform: "none" }}
                    >
                      Decline
                    </Button>
                  </>
                )}
              {["pending", "call_scheduled", "approved"].includes(selected.status) && (
                <Button
                  color="error"
                  variant="outlined"
                  disabled={acting}
                  onClick={() => onRevoke(selected._id)}
                  sx={{ textTransform: "none", mr: "auto" }}
                >
                  Revoke Request
                </Button>
              )}
              <Button onClick={() => setSelected(null)} sx={{ textTransform: "none", color: "#374151" }}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
