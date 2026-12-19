// Pure helpers for serialising an in-progress admin form into a draft snapshot
// and restoring it. No React, no network — unit-testable in isolation.
//
// A browser `File` cannot be JSON-persisted, so we walk the form state, lift
// every File out into a flat list of pending uploads (keyed by its path in the
// object), and leave a serialisable placeholder behind. On resume, a media
// reference returned by the backend is slotted back into the same path so the
// form can show a real thumbnail/name instead of an empty file input.

const isFile = (v) => typeof File !== "undefined" && v instanceof File;
const isPlainObject = (v) => v && typeof v === "object" && !Array.isArray(v) && !isFile(v);

// Fields whose uploads are sensitive (KYC / banking) → stored privately.
const PRIVATE_FIELD_HINTS = ["aadhaar", "pan", "gst", "passbook", "bank", "idproof", "kyc", "license"];
const looksPrivate = (path) => {
  const p = String(path).toLowerCase();
  return PRIVATE_FIELD_HINTS.some((h) => p.includes(h));
};

/**
 * Walk `state`, returning:
 *  - snapshot: a deep clone with every File replaced by a placeholder
 *      { __draftFile: true, field, name, size, type, private }
 *  - files: [{ path, field, file, private }] — the pending uploads to push to
 *    the draft after it is saved.
 * Placeholders already carrying a persisted media ref (__draftMedia) are kept.
 */
export const stripAndCollectFiles = (state) => {
  const files = [];
  const walk = (value, path) => {
    if (isFile(value)) {
      files.push({ path, field: path, file: value, private: looksPrivate(path) });
      return { __draftFile: true, field: path, name: value.name, size: value.size, type: value.type, private: looksPrivate(path) };
    }
    if (Array.isArray(value)) return value.map((v, i) => walk(v, `${path}[${i}]`));
    if (isPlainObject(value)) {
      const out = {};
      for (const k of Object.keys(value)) out[k] = walk(value[k], path ? `${path}.${k}` : k);
      return out;
    }
    return value; // primitive / null / already a media placeholder
  };
  const snapshot = walk(state, "");
  return { snapshot, files };
};

// Set a value at a dot/bracket path (e.g. "gallery[2].image") inside `obj`,
// mutating a shallow-cloned structure along the path. Returns the new root.
export const setAtPath = (obj, path, value) => {
  const tokens = String(path).replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean);
  if (!tokens.length) return value;
  const root = Array.isArray(obj) ? [...obj] : { ...obj };
  let cur = root;
  for (let i = 0; i < tokens.length - 1; i++) {
    const t = tokens[i];
    const child = cur[t];
    cur[t] = Array.isArray(child) ? [...child] : { ...(child || {}) };
    cur = cur[t];
  }
  cur[tokens[tokens.length - 1]] = value;
  return root;
};

/**
 * Given a saved snapshot and the draft's media[] (each { _id, field,
 * previewUrl, originalName, isPrivate }), replace each file placeholder at
 * `field` with a restored media descriptor the form can render:
 *   { __draftMedia: mediaId, previewUrl, originalName, isPrivate }
 * Placeholders with no matching media are left as-is (upload never completed).
 */
export const applyMediaToSnapshot = (snapshot, media = []) => {
  let out = snapshot;
  for (const m of media) {
    if (!m.field) continue;
    out = setAtPath(out, m.field, {
      __draftMedia: m._id,
      previewUrl: m.previewUrl,
      originalName: m.originalName,
      isPrivate: !!m.isPrivate,
    });
  }
  return out;
};

// A compact, stable string for dirty-tracking. Files become a stable token so
// two renders with the same picked file compare equal.
export const snapshotSignature = (state) => {
  const { snapshot, files } = stripAndCollectFiles(state);
  const fileSig = files.map((f) => `${f.path}:${f.file?.name}:${f.file?.size}`).sort();
  try {
    return JSON.stringify(snapshot) + "|" + fileSig.join(",");
  } catch {
    return String(Date.now()); // non-serialisable → treat as always dirty
  }
};

// Human fallback label for a draft list row.
export const draftLabel = (raw, fallback) => {
  const s = String(raw ?? "").trim();
  return s || fallback;
};
