// Admin Travel Essentials API — calls the backend /api/admin/travel-essentials
// endpoints with the existing admin Bearer token. Create/update send multipart
// (FormData) so an optional logo file rides along; a pasted logoUrl works too.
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

// Build FormData from a plain fields object (+ optional File under `logo`, and
// any number of new product-photo Files under `photos`). Array fields such as
// `highlights`, `existingPhotos` and `photoUrls` are JSON-stringified.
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
  list: () => callJson("/"),
  get: (id) => callJson(`/${id}`),
  create: (fields, logoFile, photoFiles) => callForm("/", "POST", fields, logoFile, photoFiles),
  update: (id, fields, logoFile, photoFiles) => callForm(`/${id}`, "PATCH", fields, logoFile, photoFiles),
  remove: (id) => callJson(`/${id}`, { method: "DELETE" }),
  reorder: (items) => callJson("/reorder", { method: "POST", body: { items } }),
};

// Category options — must match the server enum (models/travelPartners.js).
export const TE_CATEGORIES = [
  { value: "stays", label: "Stays (hotels)" },
  { value: "flights", label: "Flights" },
  { value: "tours", label: "Tours & Activities" },
  { value: "transport", label: "Ferries & Transport" },
  { value: "visa", label: "Visas & eVisa" },
  { value: "esim", label: "Stay Connected (eSIM)" },
  { value: "insurance", label: "Travel Insurance" },
  { value: "other", label: "Other" },
];
export const categoryLabel = (v) => TE_CATEGORIES.find((c) => c.value === v)?.label || v;
