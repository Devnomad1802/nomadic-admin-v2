// Admin Travel Essentials API — calls the backend /api/admin/travel-essentials
// endpoints with the existing admin Bearer token. Create/update send multipart
// (FormData) so an optional logo file and photos ride along; pasted URLs work too.
import { baseUrl } from "../Redux/utils/api.js";

const BASE = `${baseUrl}/admin/travel-essentials`;
const auth = () => {
  const t = localStorage.getItem("token");
  return t ? { Authorization: t.startsWith("Bearer ") ? t : `Bearer ${t}` } : {};
};

async function callJson(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...auth() },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`);
  return json;
}

function toFormData(fields, logoFile, photoFiles) {
  const fd = new FormData();
  Object.entries(fields || {}).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) fd.append(k, JSON.stringify(v));
    else fd.append(k, typeof v === "boolean" ? String(v) : v);
  });
  if (logoFile instanceof File) fd.append("logo", logoFile);
  (photoFiles || []).forEach((f) => { if (f instanceof File) fd.append("photos", f); });
  return fd;
}

async function callForm(path, method, fields, logoFile, photoFiles) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { ...auth() }, // no Content-Type: browser sets the multipart boundary
    body: toFormData(fields, logoFile, photoFiles),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`);
  return json;
}

export const travelEssentialsApi = {
  // Products (legacy partner route kept intact)
  list: () => callJson("/"),
  get: (id) => callJson(`/${id}`),
  create: (fields, logoFile, photoFiles) => callForm("/", "POST", fields, logoFile, photoFiles),
  update: (id, fields, logoFile, photoFiles) => callForm(`/${id}`, "PATCH", fields, logoFile, photoFiles),
  remove: (id) => callJson(`/${id}`, { method: "DELETE" }),
  reorder: (items) => callJson("/reorder", { method: "POST", body: { items } }),

  // Dynamic categories (nothing hard-coded)
  listCategories: () => callJson("/categories"),
  createCategory: (body) => callJson("/categories", { method: "POST", body }),
  updateCategory: (id, body) => callJson(`/categories/${id}`, { method: "PATCH", body }),
  removeCategory: (id) => callJson(`/categories/${id}`, { method: "DELETE" }),
  reorderCategories: (items) => callJson("/categories/reorder", { method: "POST", body: { items } }),
};

export const categoryLabel = (slug, categories = []) => {
  const hit = (categories || []).find((c) => c.slug === slug);
  if (hit?.name) return hit.name;
  return String(slug || "Other")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
};
