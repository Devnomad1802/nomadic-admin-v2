// Admin Careers Management — Job Postings, Applications, Settings.
// Uses the existing admin MUI design; all data from real backend records.
import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Tabs, Tab, Typography, Button, TextField, MenuItem, Chip, IconButton, Stack, Grid,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper, Dialog, DialogTitle,
  DialogContent, DialogActions, Drawer, Divider, Snackbar, Alert, CircularProgress, Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import { careersApi, APP_STATUSES, statusLabel } from "./careersApi.js";

const RUST = "#CD482A", INK = "#1F2937", GRAY = "#6B7280", LINE = "#E8E8E8";
const money = (n) => (typeof n === "number" ? n.toLocaleString() : n);
const card = { border: `1px solid ${LINE}`, borderRadius: 2, p: 2, background: "#fff" };
const statusTone = { draft: "default", published: "success", closed: "warning", archived: "default" };

export default function Careers() {
  const [tab, setTab] = useState(0);
  const [snack, setSnack] = useState("");
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography sx={{ fontSize: 22, fontWeight: 800, color: INK, mb: 0.5 }}>Careers</Typography>
      <Typography sx={{ fontSize: 13, color: GRAY, mb: 2 }}>Manage job postings and candidate applications.</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, "& .Mui-selected": { color: `${RUST} !important` }, "& .MuiTabs-indicator": { backgroundColor: RUST } }}>
        <Tab label="Job Postings" sx={{ textTransform: "none", fontWeight: 600 }} />
        <Tab label="Applications" sx={{ textTransform: "none", fontWeight: 600 }} />
        <Tab label="Settings" sx={{ textTransform: "none", fontWeight: 600 }} />
      </Tabs>
      {tab === 0 && <JobsTab onToast={setSnack} />}
      {tab === 1 && <ApplicationsTab onToast={setSnack} />}
      {tab === 2 && <SettingsTab />}
      <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack("")} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity="info" variant="filled" onClose={() => setSnack("")}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
}

// ── Jobs ─────────────────────────────────────────────────────────────────────
function JobsTab({ onToast }) {
  const [jobs, setJobs] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState(null); // job object or {} for new
  const [busy, setBusy] = useState(false);

  const load = () => {
    setJobs(null);
    const q = new URLSearchParams();
    if (status !== "all") q.set("status", status);
    if (search) q.set("search", search);
    careersApi.listJobs(`?${q}`).then((r) => setJobs(r.data || [])).catch((e) => { onToast(e.message); setJobs([]); });
  };
  useEffect(load, [status]); // search applied on button

  const stats = useMemo(() => {
    const j = jobs || [];
    return { total: j.length, published: j.filter((x) => x.status === "published").length, draft: j.filter((x) => x.status === "draft").length, closed: j.filter((x) => x.status === "closed").length };
  }, [jobs]);

  const act = async (job, patch, label) => {
    setBusy(true);
    try { await careersApi.updateJob(job._id, patch); onToast(`${job.title}: ${label}`); load(); }
    catch (e) { onToast(e.message); } finally { setBusy(false); }
  };
  const duplicate = async (job) => { try { await careersApi.duplicateJob(job._id); onToast("Duplicated as draft"); load(); } catch (e) { onToast(e.message); } };

  return (
    <>
      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[["Total", stats.total], ["Published", stats.published], ["Drafts", stats.draft], ["Closed", stats.closed]].map(([l, v]) => (
          <Grid item xs={6} md={3} key={l}><Box sx={card}><Typography sx={{ fontSize: 12, color: GRAY }}>{l}</Typography><Typography sx={{ fontSize: 24, fontWeight: 800, color: INK }}>{jobs === null ? "—" : v}</Typography></Box></Grid>
        ))}
      </Grid>

      <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        <TextField size="small" placeholder="Search title…" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
        <TextField select size="small" label="Status" value={status} onChange={(e) => setStatus(e.target.value)} sx={{ minWidth: 140 }}>
          {["all", "draft", "published", "closed", "archived"].map((s) => <MenuItem key={s} value={s}>{s === "all" ? "All" : s}</MenuItem>)}
        </TextField>
        <Button variant="outlined" onClick={load} sx={{ textTransform: "none" }}>Search</Button>
        <Box sx={{ flex: 1 }} />
        <Button variant="contained" onClick={() => setEditing({})} sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" } }}>Add Job</Button>
      </Stack>

      {jobs === null ? <Box sx={{ textAlign: "center", py: 5 }}><CircularProgress sx={{ color: RUST }} /></Box> : jobs.length === 0 ? (
        <Box sx={{ ...card, textAlign: "center", py: 5, color: GRAY }}>No job postings yet. Click “Add Job”.</Box>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead><TableRow sx={{ "& th": { fontWeight: 700, color: GRAY, fontSize: 12 } }}>
              <TableCell>Title</TableCell><TableCell>Status</TableCell><TableCell>Type</TableCell><TableCell>Location</TableCell><TableCell align="right">Applications</TableCell><TableCell align="right">Actions</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {jobs.map((j) => (
                <TableRow key={j._id} hover sx={{ "& td": { fontSize: 13 } }}>
                  <TableCell sx={{ fontWeight: 600, color: INK }}>{j.title}</TableCell>
                  <TableCell><Chip size="small" color={statusTone[j.status]} label={j.status} /></TableCell>
                  <TableCell>{j.employmentType || "—"}</TableCell>
                  <TableCell>{j.location || "—"}</TableCell>
                  <TableCell align="right">{j.applicationCount ?? 0}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end" flexWrap="wrap">
                      <Button size="small" sx={{ textTransform: "none", minWidth: 0 }} onClick={() => setEditing(j)}>Edit</Button>
                      {j.status !== "published" && <Button size="small" sx={{ textTransform: "none", color: "green", minWidth: 0 }} disabled={busy} onClick={() => act(j, { status: "published" }, "published")}>Publish</Button>}
                      {j.status === "published" && <Button size="small" sx={{ textTransform: "none", minWidth: 0 }} disabled={busy} onClick={() => act(j, { status: "draft" }, "unpublished")}>Unpublish</Button>}
                      {j.status === "published" && <Button size="small" sx={{ textTransform: "none", color: "#B23C20", minWidth: 0 }} disabled={busy} onClick={() => act(j, { status: "closed" }, "closed")}>Close</Button>}
                      {j.status === "closed" && <Button size="small" sx={{ textTransform: "none", color: "green", minWidth: 0 }} disabled={busy} onClick={() => act(j, { status: "published" }, "reopened")}>Reopen</Button>}
                      {j.status !== "archived" && <Button size="small" sx={{ textTransform: "none", color: GRAY, minWidth: 0 }} disabled={busy} onClick={() => act(j, { status: "archived" }, "archived")}>Archive</Button>}
                      <Button size="small" sx={{ textTransform: "none", minWidth: 0 }} onClick={() => duplicate(j)}>Duplicate</Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {editing && <JobEditor job={editing} onClose={() => setEditing(null)} onSaved={(msg) => { onToast(msg); setEditing(null); load(); }} onToast={onToast} />}
    </>
  );
}

const LIST_FIELDS = ["responsibilities", "requirements", "goodToHave", "benefits"];
function JobEditor({ job, onClose, onSaved, onToast }) {
  const isNew = !job._id;
  const [f, setF] = useState(() => ({
    title: job.title || "", department: job.department || "", location: job.location || "", workMode: job.workMode || "",
    employmentType: job.employmentType || "", experience: job.experience || "", workSchedule: job.workSchedule || "",
    salary: job.salary || "", summary: job.summary || "", description: job.description || "",
    responsibilities: (job.responsibilities || []).join("\n"), requirements: (job.requirements || []).join("\n"),
    goodToHave: (job.goodToHave || []).join("\n"), benefits: (job.benefits || []).join("\n"),
    applicationMethod: job.applicationMethod || "both", applicationEmail: job.applicationEmail || "",
    applicationDeadline: job.applicationDeadline ? job.applicationDeadline.slice(0, 10) : "",
    seoTitle: job.seoTitle || "", seoDescription: job.seoDescription || "",
  }));
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const save = async (status) => {
    if (!f.title.trim()) return onToast("Title is required");
    setSaving(true);
    const payload = { ...f };
    LIST_FIELDS.forEach((k) => { payload[k] = f[k].split("\n").map((x) => x.trim()).filter(Boolean); });
    payload.applicationDeadline = f.applicationDeadline || null;
    if (status) payload.status = status;
    try {
      if (isNew) await careersApi.createJob(payload); else await careersApi.updateJob(job._id, payload);
      onSaved(isNew ? "Job created" : "Job saved");
    } catch (e) { onToast(e.message); } finally { setSaving(false); }
  };

  const tf = (k, label, opts = {}) => (
    <TextField fullWidth size="small" label={label} value={f[k]} onChange={set(k)} select={opts.select} multiline={opts.multiline} minRows={opts.rows}
      type={opts.type} InputLabelProps={opts.type === "date" ? { shrink: true } : undefined} helperText={opts.helper}>
      {opts.select ? opts.options.map((o) => <MenuItem key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</MenuItem>) : null}
    </TextField>
  );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 700 }}>{isNew ? "Add Job" : "Edit Job"}<IconButton onClick={onClose} sx={{ position: "absolute", right: 8, top: 8 }}><CloseIcon /></IconButton></DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 0.5 }}>
          <Grid item xs={12} sm={6}>{tf("title", "Title *")}</Grid>
          <Grid item xs={12} sm={6}>{tf("department", "Department")}</Grid>
          <Grid item xs={12} sm={4}>{tf("location", "Location")}</Grid>
          <Grid item xs={12} sm={4}>{tf("workMode", "Work mode", { select: true, options: ["", "Remote", "On-site", "Hybrid"] })}</Grid>
          <Grid item xs={12} sm={4}>{tf("employmentType", "Engagement type")}</Grid>
          <Grid item xs={12} sm={4}>{tf("experience", "Experience")}</Grid>
          <Grid item xs={12} sm={4}>{tf("workSchedule", "Schedule")}</Grid>
          <Grid item xs={12} sm={4}>{tf("applicationDeadline", "Deadline", { type: "date" })}</Grid>
          <Grid item xs={12}>{tf("salary", "Compensation / engagement note")}</Grid>
          <Grid item xs={12}>{tf("summary", "Short summary", { multiline: true, rows: 2 })}</Grid>
          <Grid item xs={12}>{tf("description", "Detailed description", { multiline: true, rows: 4 })}</Grid>
          <Grid item xs={12} sm={6}>{tf("responsibilities", "Responsibilities (one per line)", { multiline: true, rows: 4 })}</Grid>
          <Grid item xs={12} sm={6}>{tf("requirements", "Requirements (one per line)", { multiline: true, rows: 4 })}</Grid>
          <Grid item xs={12} sm={6}>{tf("goodToHave", "Preferred qualifications (one per line)", { multiline: true, rows: 3 })}</Grid>
          <Grid item xs={12} sm={6}>{tf("benefits", "Benefits (one per line)", { multiline: true, rows: 3 })}</Grid>
          <Grid item xs={12} sm={4}>{tf("applicationMethod", "Application method", { select: true, options: [{ value: "form", label: "Form" }, { value: "email", label: "Email" }, { value: "both", label: "Both" }] })}</Grid>
          <Grid item xs={12} sm={8}>{tf("applicationEmail", "Recruitment email override", { helper: "Blank → default RECRUITMENT_EMAIL" })}</Grid>
          <Grid item xs={12} sm={6}>{tf("seoTitle", "SEO title")}</Grid>
          <Grid item xs={12} sm={6}>{tf("seoDescription", "SEO description")}</Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", color: GRAY }}>Cancel</Button>
        <Button onClick={() => save("draft")} disabled={saving} sx={{ textTransform: "none" }}>Save as Draft</Button>
        <Button onClick={() => save("published")} disabled={saving} variant="contained" sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" } }}>
          {saving ? <CircularProgress size={20} sx={{ color: "#fff" }} /> : "Publish"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Applications ─────────────────────────────────────────────────────────────
function ApplicationsTab({ onToast }) {
  const [rows, setRows] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [jobId, setJobId] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(null);

  const load = () => {
    setRows(null);
    const q = new URLSearchParams();
    if (jobId !== "all") q.set("job", jobId);
    if (status !== "all") q.set("status", status);
    if (search) q.set("search", search);
    careersApi.listApplications(`?${q}`).then((r) => setRows(r.data || [])).catch((e) => { onToast(e.message); setRows([]); });
  };
  useEffect(() => { careersApi.listJobs("").then((r) => setJobs(r.data || [])).catch(() => {}); }, []);
  useEffect(load, [jobId, status]);

  return (
    <>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        <TextField size="small" placeholder="Candidate name…" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
        <TextField select size="small" label="Role" value={jobId} onChange={(e) => setJobId(e.target.value)} sx={{ minWidth: 180 }}>
          <MenuItem value="all">All roles</MenuItem>
          {jobs.map((j) => <MenuItem key={j._id} value={j._id}>{j.title}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Status" value={status} onChange={(e) => setStatus(e.target.value)} sx={{ minWidth: 160 }}>
          <MenuItem value="all">All</MenuItem>
          {APP_STATUSES.map((s) => <MenuItem key={s} value={s}>{statusLabel(s)}</MenuItem>)}
        </TextField>
        <Button variant="outlined" onClick={load} sx={{ textTransform: "none" }}>Search</Button>
      </Stack>

      {rows === null ? <Box sx={{ textAlign: "center", py: 5 }}><CircularProgress sx={{ color: RUST }} /></Box> : rows.length === 0 ? (
        <Box sx={{ ...card, textAlign: "center", py: 5, color: GRAY }}>No applications.</Box>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead><TableRow sx={{ "& th": { fontWeight: 700, color: GRAY, fontSize: 12 } }}>
              <TableCell>Candidate</TableCell><TableCell>Role</TableCell><TableCell>Reference</TableCell><TableCell>Status</TableCell><TableCell>Notify</TableCell><TableCell>Submitted</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {rows.map((a) => (
                <TableRow key={a._id} hover sx={{ cursor: "pointer", "& td": { fontSize: 13 } }} onClick={() => setOpen(a._id)}>
                  <TableCell sx={{ fontWeight: 600, color: INK }}>{a.fullName}<Typography sx={{ fontSize: 11, color: GRAY }}>{a.email}</Typography></TableCell>
                  <TableCell>{a.jobTitle}</TableCell>
                  <TableCell>{a.reference}</TableCell>
                  <TableCell><Chip size="small" label={statusLabel(a.status)} /></TableCell>
                  <TableCell><Chip size="small" color={a.emailNotify === "sent" ? "success" : a.emailNotify === "failed" ? "error" : "default"} label={a.emailNotify} /></TableCell>
                  <TableCell>{new Date(a.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {open && <AppDrawer id={open} onClose={() => setOpen(null)} onChanged={load} onToast={onToast} />}
    </>
  );
}

function AppDrawer({ id, onClose, onChanged, onToast }) {
  const [a, setA] = useState(null);
  const [note, setNote] = useState("");
  const load = () => careersApi.getApplication(id).then((r) => setA(r.data)).catch((e) => onToast(e.message));
  useEffect(load, [id]);

  const setStatus = async (s) => { try { await careersApi.setStatus(id, s); onToast(`Status → ${statusLabel(s)}`); load(); onChanged(); } catch (e) { onToast(e.message); } };
  const addNote = async () => { if (!note.trim()) return; try { await careersApi.addNote(id, note); setNote(""); onToast("Note added"); load(); } catch (e) { onToast(e.message); } };
  const retry = async () => { try { const r = await careersApi.retryEmail(id); onToast(`Notify ${r.data.emailNotify} · Ack ${r.data.emailAck}`); load(); } catch (e) { onToast(e.message); } };
  const dl = async () => { try { await careersApi.downloadResume(id, a.resumeName || "resume"); } catch (e) { onToast(e.message); } };

  return (
    <Drawer anchor="right" open onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", sm: 440 }, p: 2.5 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 700, color: INK }}>Application</Typography>
        <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
      </Stack>
      {!a ? <CircularProgress sx={{ color: RUST }} /> : (
        <Stack spacing={1.5}>
          <Typography sx={{ fontSize: 18, fontWeight: 700, color: INK }}>{a.fullName}</Typography>
          <Typography sx={{ fontSize: 12, color: GRAY }}>{a.reference} · {a.jobTitle}</Typography>
          <KV k="Email" v={a.email} /><KV k="Phone" v={a.phone || "—"} /><KV k="Location" v={a.location || "—"} />
          <KV k="Experience" v={a.experience || "—"} />
          <KV k="LinkedIn" v={a.linkedin ? <a href={a.linkedin} target="_blank" rel="noreferrer">link</a> : "—"} />
          <KV k="Portfolio" v={a.portfolio ? <a href={a.portfolio} target="_blank" rel="noreferrer">link</a> : "—"} />
          <Box><Typography sx={{ fontSize: 12, color: GRAY }}>Introduction</Typography><Typography sx={{ fontSize: 13, color: INK, whiteSpace: "pre-line" }}>{a.coverLetter || "—"}</Typography></Box>
          {(a.screeningAnswers || []).map((s, i) => <Box key={i}><Typography sx={{ fontSize: 12, color: GRAY }}>{s.question}</Typography><Typography sx={{ fontSize: 13 }}>{s.answer}</Typography></Box>)}
          <Button startIcon={<DownloadIcon />} onClick={dl} disabled={!a.hasResume} variant="outlined" sx={{ textTransform: "none" }}>
            {a.hasResume ? `Download resume (${a.resumeName || "file"})` : "No resume on file"}
          </Button>
          <Divider />
          <Typography sx={{ fontSize: 12, color: GRAY }}>Status</Typography>
          <TextField select size="small" value={a.status} onChange={(e) => setStatus(e.target.value)}>
            {APP_STATUSES.map((s) => <MenuItem key={s} value={s}>{statusLabel(s)}</MenuItem>)}
          </TextField>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography sx={{ fontSize: 12, color: GRAY }}>Email — notify:</Typography><Chip size="small" label={a.emailNotify} /><Typography sx={{ fontSize: 12, color: GRAY }}>ack:</Typography><Chip size="small" label={a.emailAck} />
            <Button size="small" onClick={retry} sx={{ textTransform: "none" }}>Retry</Button>
          </Stack>
          <Divider />
          <Typography sx={{ fontSize: 12, color: GRAY }}>Internal notes</Typography>
          {(a.internalNotes || []).map((n, i) => <Typography key={i} sx={{ fontSize: 12.5, color: INK }}>• {n.note}</Typography>)}
          <Stack direction="row" spacing={1}><TextField size="small" fullWidth placeholder="Add a note…" value={note} onChange={(e) => setNote(e.target.value)} /><Button onClick={addNote} sx={{ textTransform: "none" }}>Add</Button></Stack>
          {(a.statusHistory || []).length > 0 && <Box><Typography sx={{ fontSize: 12, color: GRAY, mt: 1 }}>History</Typography>{a.statusHistory.map((h, i) => <Typography key={i} sx={{ fontSize: 12, color: GRAY }}>{statusLabel(h.status)} · {new Date(h.at).toLocaleString()}</Typography>)}</Box>}
        </Stack>
      )}
    </Drawer>
  );
}

const KV = ({ k, v }) => (
  <Stack direction="row" justifyContent="space-between"><Typography sx={{ fontSize: 12.5, color: GRAY }}>{k}</Typography><Typography sx={{ fontSize: 12.5, color: INK, fontWeight: 600 }}>{v}</Typography></Stack>
);

function SettingsTab() {
  return (
    <Box sx={{ ...card, maxWidth: 680 }}>
      <Typography sx={{ fontSize: 15, fontWeight: 700, color: INK, mb: 1 }}>Recruitment settings</Typography>
      <Stack spacing={1.25}>
        <Typography sx={{ fontSize: 13, color: GRAY }}>• <b>Default recruitment recipient</b> is the server env <code>RECRUITMENT_EMAIL</code>. Per-job overrides are set on each job (“Recruitment email override”).</Typography>
        <Typography sx={{ fontSize: 13, color: GRAY }}>• <b>Application method</b> (Form / Email / Both) is configured per job in the editor.</Typography>
        <Typography sx={{ fontSize: 13, color: GRAY }}>• <b>Candidate acknowledgment</b> is sent automatically on a successful application; delivery status is shown per application and can be retried.</Typography>
        <Typography sx={{ fontSize: 13, color: GRAY }}>• <b>Resume limits</b>: PDF/DOCX, 5 MB, stored privately; downloads are authenticated.</Typography>
        <Typography sx={{ fontSize: 13, color: GRAY }}>• No automatic rejection/selection emails are sent on status change.</Typography>
        <Typography sx={{ fontSize: 12, color: GRAY, mt: 1 }}>A dedicated settings store can be added later; today these are env- and per-job-configured (honest — no simulated settings UI).</Typography>
      </Stack>
    </Box>
  );
}
