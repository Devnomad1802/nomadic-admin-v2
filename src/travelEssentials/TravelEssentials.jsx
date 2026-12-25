// Admin Travel Essentials Management — curated host recommendations +
// admin-managed dynamic categories. Uses existing admin MUI design.
import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion, AccordionDetails, AccordionSummary,
  Alert, Avatar, Box, Button, Chip, CircularProgress, Divider, Drawer,
  FormControlLabel, Grid, IconButton, MenuItem, Paper, Snackbar, Stack,
  Switch, Tab, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Tabs, TextField, Tooltip, Typography,
} from "@mui/material";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { travelEssentialsApi, categoryLabel } from "./travelEssentialsApi.js";

const RUST = "#CD482A", INK = "#1F2937", GRAY = "#6B7280", LINE = "#E8E8E8";
const card = { border: `1px solid ${LINE}`, borderRadius: 2, p: 2, background: "#fff" };

const EMPTY = {
  name: "", category: "packing", whyRecommend: "", bestFor: "", affiliateUrl: "",
  tagline: "", description: "", ctaLabel: "", logoUrl: "", brandColor: "", badge: "",
  discountNote: "", coverage: "", highlights: "", featured: false, status: "published", order: 0,
};

export default function TravelEssentials() {
  const [tab, setTab] = useState(0);
  const [rows, setRows] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(null);
  const [snack, setSnack] = useState({ msg: "", sev: "info" });
  const toast = (msg, sev = "info") => setSnack({ msg, sev });

  const loadAll = () => {
    setRows(null);
    setLoadError("");
    Promise.all([travelEssentialsApi.list(), travelEssentialsApi.listCategories()])
      .then(([prodRes, catRes]) => {
        setRows(prodRes.data || []);
        setCategories(catRes.data || prodRes.categories || []);
      })
      .catch((e) => {
        setLoadError(e.message || "Could not load Travel Essentials");
        setRows([]);
      });
  };
  useEffect(loadAll, []);

  const stats = useMemo(() => {
    const r = rows || [];
    return {
      total: r.length,
      visible: r.filter((x) => x.status === "published").length,
      hidden: r.filter((x) => x.status === "draft").length,
      featured: r.filter((x) => x.featured).length,
    };
  }, [rows]);

  const del = async (row) => {
    if (!window.confirm(`Delete "${row.name}"? This removes it from the public page.`)) return;
    try { await travelEssentialsApi.remove(row._id); toast("Product deleted", "success"); loadAll(); }
    catch (e) { toast(e.message, "error"); }
  };

  const toggleVisibility = async (row) => {
    const next = row.status === "published" ? "draft" : "published";
    try {
      await travelEssentialsApi.update(row._id, { status: next });
      toast(next === "published" ? "Now visible on website" : "Hidden from website", "success");
      loadAll();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const toggleFeatured = async (row) => {
    try {
      await travelEssentialsApi.update(row._id, { featured: !row.featured });
      loadAll();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const defaultCategory = categories.find((c) => c.isActive)?.slug || categories[0]?.slug || "other";

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography sx={{ fontSize: 22, fontWeight: 800, color: INK, mb: 0.5 }}>Travel Essentials</Typography>
      <Typography sx={{ fontSize: 13, color: GRAY, mb: 2 }}>
        Curated recommendations we actually use and suggest. All existing records and links stay intact.
      </Typography>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[["Total", stats.total], ["Visible", stats.visible], ["Hidden", stats.hidden], ["Featured", stats.featured]].map(([l, v]) => (
          <Grid item xs={6} md={3} key={l}>
            <Box sx={card}>
              <Typography sx={{ fontSize: 12, color: GRAY }}>{l}</Typography>
              <Typography sx={{ fontSize: 24, fontWeight: 800, color: INK }}>{rows === null ? "—" : v}</Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ borderBottom: `1px solid ${LINE}`, mb: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 700,
              color: GRAY,
              bgcolor: "transparent",
              borderRadius: 0,
              "&:hover": { bgcolor: "transparent" },
              "&.Mui-focusVisible": { bgcolor: "transparent" },
            },
            "& .Mui-selected": { color: `${RUST} !important` },
            "& .MuiTabs-indicator": { backgroundColor: RUST },
          }}
        >
          <Tab disableRipple label={`Products (${rows === null ? "…" : rows.length})`} />
          <Tab disableRipple label={`Categories (${categories.length})`} />
        </Tabs>
      </Box>

      {rows === null ? (
        <Box sx={{ textAlign: "center", py: 5 }}><CircularProgress sx={{ color: RUST }} /></Box>
      ) : loadError ? (
        <Box sx={{ ...card, textAlign: "center", py: 5 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: INK, mb: 0.5 }}>Couldn&apos;t load Travel Essentials</Typography>
          <Typography sx={{ fontSize: 13, color: GRAY, mb: 2 }}>{loadError}</Typography>
          <Button variant="contained" onClick={loadAll} sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" } }}>Retry</Button>
        </Box>
      ) : tab === 0 ? (
        <>
          <Stack direction="row" sx={{ mb: 2 }}>
            <Box sx={{ flex: 1 }} />
            <Button
              variant="contained"
              onClick={() => setEditing({ ...EMPTY, category: defaultCategory })}
              sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" } }}
            >
              Add Product
            </Button>
          </Stack>

          {rows.length === 0 ? (
            <Box sx={{ ...card, textAlign: "center", py: 5, color: GRAY }}>No products yet. Click “Add Product”.</Box>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ "& th": { fontWeight: 700, color: INK, bgcolor: "#FAFAFA" } }}>
                    <TableCell>Product</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Best for</TableCell>
                    <TableCell align="center">Visible</TableCell>
                    <TableCell align="center">Featured</TableCell>
                    <TableCell align="center">Order</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((r) => {
                    const thumb = r.photos?.[0]?.url || r.logoUrl || "";
                    const summary = r.whyRecommend || r.tagline || "";
                    return (
                      <TableRow key={r._id} hover>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            {thumb ? (
                              <Box
                                component="img"
                                src={thumb}
                                alt=""
                                sx={{ width: 52, height: 39, borderRadius: 1, objectFit: "cover", border: `1px solid ${LINE}`, flexShrink: 0 }}
                              />
                            ) : (
                              <Avatar variant="rounded" sx={{ width: 52, height: 39, bgcolor: "#F3EFE8", color: INK, fontSize: 13 }}>
                                {(r.name || "?")[0]}
                              </Avatar>
                            )}
                            <Box sx={{ minWidth: 0 }}>
                              <Typography sx={{ fontSize: 14, fontWeight: 700, color: INK }}>{r.name}</Typography>
                              {summary && (
                                <Typography sx={{ fontSize: 12, color: GRAY, maxWidth: 280, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {summary}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell><Typography sx={{ fontSize: 13 }}>{categoryLabel(r.category, categories)}</Typography></TableCell>
                        <TableCell>
                          {r.bestFor ? <Chip size="small" label={r.bestFor} variant="outlined" /> : <Typography sx={{ color: GRAY, fontSize: 12 }}>—</Typography>}
                        </TableCell>
                        <TableCell align="center">
                          <Switch
                            size="small"
                            color="primary"
                            checked={r.status === "published"}
                            onChange={() => toggleVisibility(r)}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Switch
                            size="small"
                            color="primary"
                            checked={!!r.featured}
                            onChange={() => toggleFeatured(r)}
                          />
                        </TableCell>
                        <TableCell align="center">{r.order ?? 0}</TableCell>
                        <TableCell align="right">
                          <Tooltip title="Open link"><span>
                            <IconButton size="small" disabled={!r.affiliateUrl} onClick={() => window.open(r.affiliateUrl, "_blank", "sponsored nofollow noopener noreferrer")}><OpenInNewIcon fontSize="small" /></IconButton>
                          </span></Tooltip>
                          <Tooltip title="Edit"><IconButton size="small" onClick={() => setEditing(r)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                          <Tooltip title="Delete"><IconButton size="small" onClick={() => del(r)}><DeleteIcon fontSize="small" sx={{ color: "#C0392B" }} /></IconButton></Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      ) : (
        <CategoriesManager
          categories={categories}
          onChanged={(msg) => { toast(msg, "success"); loadAll(); }}
          onError={(msg) => toast(msg, "error")}
        />
      )}

      {editing && (
        <ProductForm
          initial={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={(msg) => { setEditing(null); toast(msg, "success"); loadAll(); }}
          onError={(msg) => toast(msg, "error")}
        />
      )}

      <Snackbar open={!!snack.msg} autoHideDuration={4000} onClose={() => setSnack({ msg: "", sev: "info" })} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack({ msg: "", sev: "info" })}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ── Dynamic categories management ────────────────────────────────────────────
function CategoriesManager({ categories, onChanged, onError }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const add = async () => {
    if (!name.trim()) return onError("Category name is required");
    setBusy(true);
    try {
      await travelEssentialsApi.createCategory({ name: name.trim(), description: description.trim() });
      setName(""); setDescription("");
      onChanged("Category added");
    } catch (e) { onError(e.message); }
    finally { setBusy(false); }
  };

  const startEdit = (c) => { setEditingId(c._id); setEditName(c.name); setEditDesc(c.description || ""); };
  const saveEdit = async (id) => {
    if (!editName.trim()) return onError("Category name cannot be empty");
    setBusy(true);
    try {
      await travelEssentialsApi.updateCategory(id, { name: editName.trim(), description: editDesc.trim() });
      setEditingId(null);
      onChanged("Category updated");
    } catch (e) { onError(e.message); }
    finally { setBusy(false); }
  };

  const toggleActive = async (c) => {
    try {
      await travelEssentialsApi.updateCategory(c._id, { isActive: !c.isActive });
      onChanged(c.isActive ? "Category hidden" : "Category shown");
    } catch (e) { onError(e.message); }
  };

  const move = async (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= categories.length) return;
    const next = [...categories];
    [next[idx], next[j]] = [next[j], next[idx]];
    const items = next.map((c, i) => ({ id: c._id, order: (i + 1) * 10 }));
    try {
      await travelEssentialsApi.reorderCategories(items);
      onChanged("Category order updated");
    } catch (e) { onError(e.message); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await travelEssentialsApi.removeCategory(c._id);
      onChanged("Category deleted");
    } catch (e) { onError(e.message); }
  };

  return (
    <Box>
      <Box sx={{ ...card, mb: 2 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 700, color: INK, mb: 1.5 }}>Add category</Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField size="small" label="Name" placeholder="e.g. Packing" value={name} onChange={(e) => setName(e.target.value)} sx={{ flex: 1 }} />
          <TextField size="small" label="Short note (optional)" placeholder="Shown under the heading" value={description} onChange={(e) => setDescription(e.target.value)} sx={{ flex: 2 }} />
          <Button variant="contained" disabled={busy} onClick={add} sx={{ textTransform: "none", bgcolor: RUST, "&:hover": { bgcolor: "#b23c20" }, whiteSpace: "nowrap" }}>
            Add Category
          </Button>
        </Stack>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ "& th": { fontWeight: 700, color: INK, bgcolor: "#FAFAFA" } }}>
              <TableCell>Order</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell align="center">Products</TableCell>
              <TableCell align="center">Visible</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((c, idx) => (
              <TableRow key={c._id} hover>
                <TableCell sx={{ width: 96 }}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <IconButton size="small" disabled={idx === 0} onClick={() => move(idx, -1)} aria-label="Move up"><ArrowUpwardIcon fontSize="small" /></IconButton>
                    <IconButton size="small" disabled={idx === categories.length - 1} onClick={() => move(idx, 1)} aria-label="Move down"><ArrowDownwardIcon fontSize="small" /></IconButton>
                  </Stack>
                </TableCell>
                <TableCell>
                  {editingId === c._id ? (
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                      <TextField size="small" value={editName} onChange={(e) => setEditName(e.target.value)} label="Name" />
                      <TextField size="small" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} label="Note" sx={{ flex: 1 }} />
                    </Stack>
                  ) : (
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography sx={{ fontSize: 14, fontWeight: 700, color: INK }}>{c.name}</Typography>
                        {c.isLegacy && <Chip size="small" label="Legacy" variant="outlined" sx={{ height: 18, fontSize: 10 }} />}
                      </Stack>
                      {c.description && <Typography sx={{ fontSize: 12, color: GRAY }}>{c.description}</Typography>}
                    </Box>
                  )}
                </TableCell>
                <TableCell><Typography sx={{ fontSize: 12, color: GRAY, fontFamily: "monospace" }}>{c.slug}</Typography></TableCell>
                <TableCell align="center"><Typography sx={{ fontSize: 13 }}>{c.productCount ?? 0}</Typography></TableCell>
                <TableCell align="center">
                  <Switch size="small" color="primary" checked={c.isActive !== false} onChange={() => toggleActive(c)} />
                </TableCell>
                <TableCell align="right">
                  {editingId === c._id ? (
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Button size="small" onClick={() => saveEdit(c._id)} disabled={busy} sx={{ textTransform: "none", color: RUST }}>Save</Button>
                      <Button size="small" onClick={() => setEditingId(null)} sx={{ textTransform: "none", color: GRAY }}>Cancel</Button>
                    </Stack>
                  ) : (
                    <>
                      <Tooltip title="Edit"><IconButton size="small" onClick={() => startEdit(c)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title={c.productCount > 0 ? "Move products out first" : "Delete"}><span>
                        <IconButton size="small" disabled={(c.productCount || 0) > 0} onClick={() => remove(c)}><DeleteIcon fontSize="small" sx={{ color: (c.productCount || 0) > 0 ? "#D1D5DB" : "#C0392B" }} /></IconButton>
                      </span></Tooltip>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography sx={{ fontSize: 12, color: GRAY, mt: 1.5 }}>
        Note: Categories with no published products are automatically hidden on the public website.
      </Typography>
    </Box>
  );
}

// ── Create / edit product drawer ──────────────────────────────────────────────
function ProductForm({ initial, categories, onClose, onSaved, onError }) {
  const isNew = !initial._id;
  const [f, setF] = useState(() => ({
    ...EMPTY,
    ...initial,
    whyRecommend: initial.whyRecommend || initial.tagline || "",
    bestFor: initial.bestFor || "",
    highlights: Array.isArray(initial.highlights) ? initial.highlights.join("\n") : (initial.highlights || ""),
  }));
  const [logoFile, setLogoFile] = useState(null);
  const [preview, setPreview] = useState(initial.logoUrl || "");
  const [busy, setBusy] = useState(false);

  const MAX_PHOTOS = 6;
  const [photoItems, setPhotoItems] = useState(() =>
    (Array.isArray(initial.photos) ? initial.photos : [])
      .filter((p) => p && p.url)
      .map((p) => ({ kind: "url", url: p.url, key: p.key || "" }))
  );
  const [photoUrlInput, setPhotoUrlInput] = useState("");

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const onPickLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const onPickPhotos = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setPhotoItems((prev) => {
      const room = MAX_PHOTOS - prev.length;
      const add = files.slice(0, Math.max(0, room)).map((file) => ({
        kind: "file", file, preview: URL.createObjectURL(file),
      }));
      return [...prev, ...add];
    });
    e.target.value = "";
  };
  const addPhotoUrl = () => {
    const url = photoUrlInput.trim();
    if (!url) return;
    setPhotoItems((prev) => (prev.length >= MAX_PHOTOS ? prev : [...prev, { kind: "url", url, key: "" }]));
    setPhotoUrlInput("");
  };
  const removePhoto = (i) => setPhotoItems((prev) => prev.filter((_, idx) => idx !== i));
  const movePhoto = (i, dir) => setPhotoItems((prev) => {
    const j = i + dir;
    if (j < 0 || j >= prev.length) return prev;
    const next = [...prev];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });

  // Ensure current category is always selectable even if inactive/unseeded.
  const catOptions = useMemo(() => {
    const list = [...(categories || [])];
    if (f.category && !list.some((c) => c.slug === f.category)) {
      list.push({ slug: f.category, name: categoryLabel(f.category, list) });
    }
    return list;
  }, [categories, f.category]);

  const save = async () => {
    if (!f.name.trim()) return onError("Name is required");
    if (!f.affiliateUrl.trim()) return onError("Link URL is required");
    setBusy(true);
    const highlights = String(f.highlights || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const keptPhotos = photoItems.filter((p) => p.kind === "url").map((p) => ({ url: p.url, key: p.key || "" }));
    const photoFiles = photoItems.filter((p) => p.kind === "file").map((p) => p.file);
    const payload = {
      name: f.name,
      category: f.category,
      whyRecommend: f.whyRecommend,
      bestFor: f.bestFor,
      tagline: f.tagline || f.whyRecommend, // keeps legacy consumers populated
      description: f.description,
      affiliateUrl: f.affiliateUrl,
      ctaLabel: f.ctaLabel,
      brandColor: f.brandColor,
      badge: f.badge,
      discountNote: f.discountNote,
      coverage: f.coverage,
      featured: !!f.featured,
      status: f.status === "draft" ? "draft" : "published",
      order: Number(f.order) || 0,
      highlights,
      ...(logoFile ? {} : { logoUrl: f.logoUrl }),
      ...(isNew ? { photoUrls: keptPhotos.map((p) => p.url) } : { existingPhotos: keptPhotos }),
    };
    try {
      if (isNew) await travelEssentialsApi.create(payload, logoFile, photoFiles);
      else await travelEssentialsApi.update(initial._id, payload, logoFile, photoFiles);
      onSaved(isNew ? "Product created" : "Product updated");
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
          {isNew ? "Add Product" : `Edit — ${initial.name}`}
        </Typography>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </Stack>
      <Divider sx={{ mb: 2 }} />

      <Stack spacing={2}>
        <TextField {...field} label="Product name *" value={f.name} onChange={set("name")} />
        <TextField {...field} select label="Category" value={f.category} onChange={set("category")}>
          {catOptions.map((c) => <MenuItem key={c.slug} value={c.slug}>{c.name}</MenuItem>)}
        </TextField>
        <TextField
          {...field}
          label="Why we recommend it"
          placeholder="1–2 calm sentences on why you actually use it."
          value={f.whyRecommend}
          onChange={set("whyRecommend")}
          multiline
          minRows={2}
        />
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          <TextField {...field} label="Best for (optional)" placeholder="e.g. Long flights" value={f.bestFor} onChange={set("bestFor")} />
          <TextField {...field} label="Sort order" type="number" value={f.order} onChange={set("order")} helperText="Lower = first" />
        </Box>
        <TextField {...field} label="Link URL *" placeholder="https://…" value={f.affiliateUrl} onChange={set("affiliateUrl")} />

        <Stack direction="row" spacing={3}>
          <FormControlLabel
            control={<Switch checked={f.status === "published"} onChange={(e) => setF((p) => ({ ...p, status: e.target.checked ? "published" : "draft" }))} sx={{ "& .Mui-checked": { color: RUST } }} />}
            label={<Typography sx={{ fontSize: 14, color: INK }}>Show on website</Typography>}
          />
          <FormControlLabel
            control={<Switch checked={!!f.featured} onChange={(e) => setF((p) => ({ ...p, featured: e.target.checked }))} sx={{ "& .Mui-checked": { color: RUST } }} />}
            label={<Typography sx={{ fontSize: 14, color: INK }}>Featured</Typography>}
          />
        </Stack>

        <Divider />
        <Stack direction="row" alignItems="baseline" spacing={1}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: INK }}>Photo</Typography>
          <Typography sx={{ fontSize: 12, color: GRAY }}>{photoItems.length}/{MAX_PHOTOS} · first = card photo (4:3)</Typography>
        </Stack>

        {photoItems.length > 0 && (
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1 }}>
            {photoItems.map((p, i) => (
              <Box key={p.key || p.url || i} sx={{ position: "relative", borderRadius: 1, overflow: "hidden", border: `1px solid ${LINE}`, aspectRatio: "4 / 3", bgcolor: "#FAFAFA" }}>
                <Box component="img" src={p.kind === "file" ? p.preview : p.url} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                {i === 0 && <Chip size="small" label="Main" sx={{ position: "absolute", top: 4, left: 4, height: 20, fontSize: 10, bgcolor: RUST, color: "#fff" }} />}
                <IconButton size="small" onClick={() => removePhoto(i)} aria-label="Remove photo" sx={{ position: "absolute", top: 2, right: 2, bgcolor: "rgba(0,0,0,0.55)", color: "#fff", "&:hover": { bgcolor: "rgba(0,0,0,0.75)" }, p: 0.3 }}>
                  <CloseIcon sx={{ fontSize: 14 }} />
                </IconButton>
                <Stack direction="row" sx={{ position: "absolute", bottom: 0, left: 0, right: 0, bgcolor: "rgba(0,0,0,0.5)" }}>
                  <IconButton size="small" disabled={i === 0} onClick={() => movePhoto(i, -1)} aria-label="Move left" sx={{ color: "#fff", flex: 1, borderRadius: 0, p: 0.2, "&.Mui-disabled": { color: "rgba(255,255,255,0.3)" } }}><KeyboardArrowLeftIcon sx={{ fontSize: 18 }} /></IconButton>
                  <IconButton size="small" disabled={i === photoItems.length - 1} onClick={() => movePhoto(i, 1)} aria-label="Move right" sx={{ color: "#fff", flex: 1, borderRadius: 0, p: 0.2, "&.Mui-disabled": { color: "rgba(255,255,255,0.3)" } }}><KeyboardArrowRightIcon sx={{ fontSize: 18 }} /></IconButton>
                </Stack>
              </Box>
            ))}
          </Box>
        )}

        <Button variant="outlined" component="label" disabled={photoItems.length >= MAX_PHOTOS} sx={{ textTransform: "none", color: RUST, borderColor: RUST, "&:hover": { borderColor: "#b23c20", bgcolor: "rgba(205,72,42,0.06)" } }}>
          Upload photos
          <input type="file" accept="image/*" hidden multiple onChange={onPickPhotos} />
        </Button>
        <Stack direction="row" spacing={1} alignItems="flex-start">
          <TextField
            {...field} label="…or paste a photo URL" placeholder="https://…" value={photoUrlInput}
            onChange={(e) => setPhotoUrlInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addPhotoUrl(); } }}
            disabled={photoItems.length >= MAX_PHOTOS}
          />
          <Button onClick={addPhotoUrl} disabled={!photoUrlInput.trim() || photoItems.length >= MAX_PHOTOS} sx={{ textTransform: "none", color: RUST, mt: 0.5 }}>Add</Button>
        </Stack>

        {/* Legacy fields preserved intact — not deleted, tucked away cleanly */}
        <Accordion variant="outlined" sx={{ borderColor: LINE, "&:before": { display: "none" } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography sx={{ fontSize: 13, fontWeight: 700, color: GRAY }}>Legacy / Extra fields (logo, notes)</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar src={preview || undefined} variant="rounded" sx={{ width: 44, height: 44, bgcolor: f.brandColor || RUST }}>
                  {(f.name || "?")[0]}
                </Avatar>
                <Button size="small" variant="outlined" component="label" sx={{ textTransform: "none", color: RUST, borderColor: RUST }}>
                  Upload logo
                  <input type="file" accept="image/*" hidden onChange={onPickLogo} />
                </Button>
              </Stack>
              <TextField {...field} label="Logo URL" value={f.logoUrl} onChange={(e) => { setF((p) => ({ ...p, logoUrl: e.target.value })); if (!logoFile) setPreview(e.target.value); }} />
              <TextField {...field} label="Legacy description" value={f.description} onChange={set("description")} multiline minRows={2} />
              <TextField {...field} label="Coverage" value={f.coverage} onChange={set("coverage")} />
              <TextField {...field} label="Legacy highlights (one per line)" value={f.highlights} onChange={set("highlights")} multiline minRows={2} />
            </Stack>
          </AccordionDetails>
        </Accordion>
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
