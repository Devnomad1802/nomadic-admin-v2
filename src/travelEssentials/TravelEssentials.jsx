// Admin Travel Essentials Management — CRUD for affiliate partners shown on the
// public /travel-essentials page. Uses the existing admin MUI design. All data
// from real backend records (/api/admin/travel-essentials).
import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Typography, Button, TextField, MenuItem, Chip, IconButton, Stack, Grid,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper, Drawer,
  Divider, Snackbar, Alert, CircularProgress, Tooltip, Switch, FormControlLabel, Avatar,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { travelEssentialsApi, TE_CATEGORIES, categoryLabel } from "./travelEssentialsApi.js";

const RUST = "#CD482A", INK = "#1F2937", GRAY = "#6B7280", LINE = "#E8E8E8";
const card = { border: `1px solid ${LINE}`, borderRadius: 2, p: 2, background: "#fff" };

const EMPTY = {
  name: "", category: "stays", tagline: "", description: "", affiliateUrl: "",
  ctaLabel: "", logoUrl: "", brandColor: "", badge: "", discountNote: "", coverage: "",
  highlights: "", featured: false, status: "published", order: 0,
};

export default function TravelEssentials() {
  const [rows, setRows] = useState(null);
  const [loadError, setLoadError] = useState(""); // set when the list fails (≠ empty list)
  const [editing, setEditing] = useState(null); // partner object, {} for new, or null
  const [snack, setSnack] = useState({ msg: "", sev: "info" });
  const toast = (msg, sev = "info") => setSnack({ msg, sev });

  const load = () => {
    setRows(null);
    setLoadError("");
    travelEssentialsApi.list()
      .then((r) => setRows(r.data || []))
      .catch((e) => { setLoadError(e.message || "Could not load partners"); setRows([]); });
  };
  useEffect(load, []);

  const stats = useMemo(() => {
    const r = rows || [];
    return {
      total: r.length,
      published: r.filter((x) => x.status === "published").length,
      draft: r.filter((x) => x.status === "draft").length,
      clicks: r.reduce((s, x) => s + (x.clicks || 0), 0),
    };
  }, [rows]);

  const del = async (row) => {
    if (!window.confirm(`Delete "${row.name}"? This removes it from the public page.`)) return;
    try { await travelEssentialsApi.remove(row._id); toast("Partner deleted"); load(); }
    catch (e) { toast(e.message, "error"); }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography sx={{ fontSize: 22, fontWeight: 800, color: INK, mb: 0.5 }}>Travel Essentials</Typography>
      <Typography sx={{ fontSize: 13, color: GRAY, mb: 2 }}>
        Manage the affiliate partners (hotels, flights, tours, ferries, visas…) shown on the public Travel Essentials page.
      </Typography>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[["Total", stats.total], ["Published", stats.published], ["Drafts", stats.draft], ["Total clicks", stats.clicks]].map(([l, v]) => (
          <Grid item xs={6} md={3} key={l}>
            <Box sx={card}>
              <Typography sx={{ fontSize: 12, color: GRAY }}>{l}</Typography>
              <Typography sx={{ fontSize: 24, fontWeight: 800, color: INK }}>{rows === null ? "—" : v}</Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Stack direction="row" sx={{ mb: 2 }}>
        <Box sx={{ flex: 1 }} />
        <Button variant="contained" onClick={() => setEditing({ ...EMPTY })} sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" } }}>
          Add Partner
        </Button>
      </Stack>

      {rows === null ? (
        <Box sx={{ textAlign: "center", py: 5 }}><CircularProgress sx={{ color: RUST }} /></Box>
      ) : loadError ? (
        <Box sx={{ ...card, textAlign: "center", py: 5 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: INK, mb: 0.5 }}>Couldn’t load partners</Typography>
          <Typography sx={{ fontSize: 13, color: GRAY, mb: 2 }}>{loadError}</Typography>
          <Button variant="contained" onClick={load} sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" } }}>Retry</Button>
        </Box>
      ) : rows.length === 0 ? (
        <Box sx={{ ...card, textAlign: "center", py: 5, color: GRAY }}>No partners yet. Click “Add Partner”.</Box>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow sx={{ "& th": { fontWeight: 700, color: INK, bgcolor: "#FAFAFA" } }}>
                <TableCell>Partner</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Featured</TableCell>
                <TableCell align="center">Order</TableCell>
                <TableCell align="center">Clicks</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r._id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar src={r.logoUrl || undefined} variant="rounded" sx={{ width: 34, height: 34, bgcolor: r.brandColor || RUST, fontSize: 14 }}>
                        {(r.name || "?")[0]}
                      </Avatar>
                      <Box>
                        <Typography sx={{ fontSize: 14, fontWeight: 700, color: INK }}>{r.name}</Typography>
                        {r.tagline && <Typography sx={{ fontSize: 12, color: GRAY }}>{r.tagline}</Typography>}
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell><Typography sx={{ fontSize: 13 }}>{categoryLabel(r.category)}</Typography></TableCell>
                  <TableCell>
                    <Chip size="small" label={r.status} color={r.status === "published" ? "success" : "default"} variant={r.status === "published" ? "filled" : "outlined"} />
                  </TableCell>
                  <TableCell align="center">{r.featured ? "★" : "—"}</TableCell>
                  <TableCell align="center">{r.order ?? 0}</TableCell>
                  <TableCell align="center">{r.clicks ?? 0}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Open affiliate link"><span>
                      <IconButton size="small" disabled={!r.affiliateUrl} onClick={() => window.open(r.affiliateUrl, "_blank", "noopener")}><OpenInNewIcon fontSize="small" /></IconButton>
                    </span></Tooltip>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => setEditing(r)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" onClick={() => del(r)}><DeleteIcon fontSize="small" sx={{ color: "#C0392B" }} /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {editing && (
        <PartnerForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={(msg) => { setEditing(null); toast(msg, "success"); load(); }}
          onError={(msg) => toast(msg, "error")}
        />
      )}

      <Snackbar open={!!snack.msg} autoHideDuration={4000} onClose={() => setSnack({ msg: "", sev: "info" })} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack({ msg: "", sev: "info" })}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ── Create / edit drawer ──────────────────────────────────────────────────────
function PartnerForm({ initial, onClose, onSaved, onError }) {
  const isNew = !initial._id;
  const [f, setF] = useState(() => ({
    ...EMPTY,
    ...initial,
    highlights: Array.isArray(initial.highlights) ? initial.highlights.join("\n") : (initial.highlights || ""),
  }));
  const [logoFile, setLogoFile] = useState(null);
  const [preview, setPreview] = useState(initial.logoUrl || "");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const onPickLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const save = async () => {
    if (!f.name.trim()) return onError("Name is required");
    if (!f.affiliateUrl.trim()) return onError("Affiliate URL is required");
    setBusy(true);
    // highlights: one per line (split on new lines only — commas are allowed
    // inside a single highlight, e.g. "Free cancellation, no fees").
    const highlights = String(f.highlights || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const payload = {
      name: f.name, category: f.category, tagline: f.tagline, description: f.description,
      affiliateUrl: f.affiliateUrl, ctaLabel: f.ctaLabel, brandColor: f.brandColor,
      badge: f.badge, discountNote: f.discountNote, coverage: f.coverage,
      featured: !!f.featured, status: f.status, order: Number(f.order) || 0,
      highlights,
      // Only send logoUrl when there's no new file upload (file overrides it server-side).
      ...(logoFile ? {} : { logoUrl: f.logoUrl }),
    };
    try {
      if (isNew) await travelEssentialsApi.create(payload, logoFile);
      else await travelEssentialsApi.update(initial._id, payload, logoFile);
      onSaved(isNew ? "Partner created" : "Partner updated");
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const field = { fullWidth: true, size: "small" };

  return (
    <Drawer anchor="right" open onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", sm: 480 }, p: 3 } }}>
      <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
        <Typography sx={{ fontSize: 18, fontWeight: 800, color: INK, flex: 1 }}>
          {isNew ? "Add Partner" : `Edit — ${initial.name}`}
        </Typography>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </Stack>
      <Divider sx={{ mb: 2 }} />

      <Stack spacing={2}>
        <TextField {...field} label="Name *" value={f.name} onChange={set("name")} />
        <TextField {...field} select label="Category" value={f.category} onChange={set("category")}>
          {TE_CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
        </TextField>
        <TextField {...field} label="Affiliate URL *" placeholder="https://…" value={f.affiliateUrl} onChange={set("affiliateUrl")} />
        <TextField {...field} label="Tagline" placeholder="Short one-liner" value={f.tagline} onChange={set("tagline")} />
        <TextField {...field} label="Short description" value={f.description} onChange={set("description")} multiline minRows={3} />
        <TextField {...field} label="CTA label" placeholder="e.g. Book stays on Agoda" value={f.ctaLabel} onChange={set("ctaLabel")} />
        <TextField {...field} label="Highlights (one per line)" value={f.highlights} onChange={set("highlights")} multiline minRows={3} helperText="Up to 4 shown on the card" />

        {/* CSS grid (not MUI Grid) so the two columns align with the full-width
            fields above and never overflow the padded drawer. */}
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          <TextField {...field} label="Badge" placeholder="Editor's pick" value={f.badge} onChange={set("badge")} />
          <TextField {...field} label="Discount note" placeholder="Save 10%" value={f.discountNote} onChange={set("discountNote")} />
          <TextField {...field} label="Coverage" placeholder="Worldwide" value={f.coverage} onChange={set("coverage")} />
          <TextField {...field} label="Order" type="number" value={f.order} onChange={set("order")} helperText="Lower = first" />
          <TextField {...field} label="Brand color" placeholder="#CF4A2C" value={f.brandColor} onChange={set("brandColor")} />
          <TextField {...field} select label="Status" value={f.status} onChange={set("status")}>
            <MenuItem value="published">Published</MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
          </TextField>
        </Box>

        <FormControlLabel
          control={<Switch checked={!!f.featured} onChange={(e) => setF((p) => ({ ...p, featured: e.target.checked }))} sx={{ "& .Mui-checked": { color: RUST } }} />}
          label={<Typography sx={{ fontSize: 14, color: INK }}>Featured (large hero card)</Typography>}
        />

        <Divider />
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: INK }}>Logo</Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar src={preview || undefined} variant="rounded" sx={{ width: 56, height: 56, bgcolor: f.brandColor || RUST }}>
            {(f.name || "?")[0]}
          </Avatar>
          <Button variant="outlined" component="label" sx={{ textTransform: "none", color: RUST, borderColor: RUST, "&:hover": { borderColor: "#b23c20", bgcolor: "rgba(205,72,42,0.06)" } }}>
            Upload logo
            <input type="file" accept="image/*" hidden onChange={onPickLogo} />
          </Button>
        </Stack>
        <TextField {...field} label="…or paste a logo URL" placeholder="https://…" value={f.logoUrl} onChange={(e) => { setF((p) => ({ ...p, logoUrl: e.target.value })); if (!logoFile) setPreview(e.target.value); }} />
      </Stack>

      <Divider sx={{ my: 2 }} />
      <Stack direction="row" spacing={1} justifyContent="flex-end">
        <Button onClick={onClose} sx={{ textTransform: "none", color: GRAY }}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={busy} sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" } }}>
          {busy ? "Saving…" : isNew ? "Create" : "Save changes"}
        </Button>
      </Stack>
    </Drawer>
  );
}
