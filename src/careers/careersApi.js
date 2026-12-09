// Admin Careers API — calls the backend /api/admin/careers endpoints with the
// existing admin Bearer token. Resume download streams the PRIVATE object.
import { baseUrl } from "../Redux/utils/api.js";

const BASE = `${baseUrl}/admin/careers`;
const auth = () => {
  const t = localStorage.getItem("token");
  return t ? { Authorization: t.startsWith("Bearer ") ? t : `Bearer ${t}` } : {};
};

async function call(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...auth() },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`);
  return json;
}

export const careersApi = {
  listJobs: (q = "") => call(`/jobs${q}`),
  getJob: (id) => call(`/jobs/${id}`),
  createJob: (payload) => call("/jobs", { method: "POST", body: payload }),
  updateJob: (id, payload) => call(`/jobs/${id}`, { method: "PATCH", body: payload }),
  duplicateJob: (id) => call(`/jobs/${id}/duplicate`, { method: "POST" }),
  listApplications: (q = "") => call(`/applications${q}`),
  getApplication: (id) => call(`/applications/${id}`),
  setStatus: (id, status) => call(`/applications/${id}/status`, { method: "PATCH", body: { status } }),
  addNote: (id, note) => call(`/applications/${id}/notes`, { method: "POST", body: { note } }),
  retryEmail: (id) => call(`/applications/${id}/retry-email`, { method: "POST" }),
  resumeUrl: (id) => `${BASE}/applications/${id}/resume`,
  // Resume must be fetched with the auth header, then opened as a blob (private).
  downloadResume: async (id, filename = "resume") => {
    const res = await fetch(`${BASE}/applications/${id}/resume`, { headers: auth() });
    if (!res.ok) throw new Error("Could not download resume");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  },
};

export const APP_STATUSES = ["new", "under_review", "shortlisted", "interview_scheduled", "selected", "rejected", "withdrawn", "archived"];
export const statusLabel = (s) => ({ new: "New", under_review: "Under review", shortlisted: "Shortlisted", interview_scheduled: "Interview scheduled", selected: "Selected", rejected: "Rejected", withdrawn: "Withdrawn", archived: "Archived" }[s] || s);
