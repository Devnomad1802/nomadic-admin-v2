// Turn an already-uploaded draft asset (served at a URL) back into a File, so
// the existing create/update endpoints — which expect multipart file uploads —
// can reuse it at final Save without the admin re-selecting the file.
//
// The bytes already live in storage; we just fetch them to the browser and wrap
// them as a File. If the fetch is blocked (e.g. CORS on the storage origin),
// the caller falls back to asking the admin to re-select that one file.

const API_BASE = (import.meta.env?.VITE_API_URL || "").replace(/\/$/, "");

// Resolve a possibly-relative preview URL (private assets are served from our
// API as `/api/form-drafts/...`) to an absolute, fetchable URL.
const absolute = (url) => {
  if (!url) return url;
  if (/^https?:\/\//i.test(url)) return url;
  // API_BASE already ends in /api; our media paths start with /api, so strip one.
  const base = API_BASE.replace(/\/api$/, "");
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
};

const fileNameFromUrl = (url, fallback = "file") => {
  try {
    const clean = url.split("?")[0];
    const last = clean.substring(clean.lastIndexOf("/") + 1);
    return decodeURIComponent(last) || fallback;
  } catch {
    return fallback;
  }
};

/**
 * Fetch a URL and return a File. Private (same-origin API) assets are fetched
 * with credentials. Throws if the asset can't be retrieved.
 */
export async function urlToFile(url, name) {
  const abs = absolute(url);
  const sameOrigin = abs.startsWith(API_BASE.replace(/\/api$/, "")) || abs.startsWith("/");
  const res = await fetch(abs, sameOrigin ? { credentials: "include" } : {});
  if (!res.ok) throw new Error(`fetch ${res.status}`);
  const blob = await res.blob();
  return new File([blob], name || fileNameFromUrl(abs), {
    type: blob.type || "application/octet-stream",
  });
}

/**
 * Resolve one image field for final submit.
 *  - a File / Blob → returned unchanged (freshly picked this session)
 *  - a string URL (restored from a draft) → fetched back into a File
 *  - anything else / null → returned as-is
 * On fetch failure returns { error: true, url } so the caller can prompt a
 * targeted re-select for just that file.
 */
export async function resolveImageField(value, name) {
  if (!value) return value;
  if (typeof File !== "undefined" && (value instanceof File || value instanceof Blob)) return value;
  if (typeof value === "string" && (/^https?:\/\//i.test(value) || value.startsWith("/"))) {
    try {
      return await urlToFile(value, name);
    } catch {
      return { error: true, url: value };
    }
  }
  return value;
}

/** Resolve an array of image values (e.g. a gallery), preserving order. */
export async function resolveImageList(list, baseName = "gallery") {
  if (!Array.isArray(list)) return list;
  const out = [];
  for (let i = 0; i < list.length; i++) {
    out.push(await resolveImageField(list[i], `${baseName}-${i + 1}.jpg`));
  }
  return out;
}
