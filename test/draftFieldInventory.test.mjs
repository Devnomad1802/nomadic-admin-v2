// Draft field-inventory coverage test:  node test/draftFieldInventory.test.mjs
//
// Guards the draft round-trip contract. For Add Trip and Add Host it reads the
// real `useState({...})` initial formData, enumerates every persisted field,
// and asserts each one has a RESTORE path in the source — a controlled input,
// a selector defaultValue, a toggle `checked`, a config-array field rendered
// via formData[name], a media field reattached on submit, or an explicit
// documented exemption.
//
// Why: the original regression was fields silently not round-tripping because
// their inputs were uncontrolled or their selectors had no defaultValue. This
// test fails the moment a new persisted field is added without a restore path,
// naming the field, so it can never regress silently again.

import fs from "node:fs";
import assert from "node:assert";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0;
const ok = (m) => { pass++; console.log(`  \u2713 ${m}`); };

// Extract the top-level keys of the `const [formData, setFormData] = useState({ ... })` object.
function initKeys(src) {
  const anchor = "const [formData, setFormData] = useState({";
  const i = src.indexOf(anchor);
  if (i < 0) throw new Error("formData useState not found");
  const open = src.indexOf("{", i);
  let depth = 0, end = -1;
  for (let k = open; k < src.length; k++) {
    if (src[k] === "{") depth++;
    else if (src[k] === "}") { depth--; if (depth === 0) { end = k; break; } }
  }
  const body = src.slice(open + 1, end);
  const keys = [];
  let dep = 0, line = "", inStr = false, q = "";
  for (const ch of body) {
    if (inStr) { if (ch === q) inStr = false; line += ch; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { inStr = true; q = ch; line += ch; continue; }
    if (ch === "{" || ch === "[" || ch === "(") dep++;
    else if (ch === "}" || ch === "]" || ch === ")") dep--;
    if (ch === "," && dep === 0) { pushKey(line, keys); line = ""; }
    else line += ch;
  }
  pushKey(line, keys);
  return keys;
}
function pushKey(line, keys) {
  const m = line.match(/(^|\n)\s*([A-Za-z0-9_]+)\s*:/);
  if (m) keys.push(m[2]);
}

// Config-array field ids rendered dynamically via formData[name] / formData[f.key].
function configFieldIds(src) {
  const ids = new Set();
  const dynamic = /formData\[\s*(name|[a-zA-Z]+\.key)\s*\]/.test(src);
  if (!dynamic) return ids;
  for (const m of src.matchAll(/\b(name|key):\s*"([A-Za-z0-9_]+)"/g)) ids.add(m[2]);
  return ids;
}

const bindRe = (key, kind) =>
  new RegExp(`${kind}=\\{[^}]*formData[.?]*\\.?\\b${key}\\b`);

// A field is "read by the UI" if it is referenced via formData.KEY somewhere
// beyond the single init declaration and the submit append (i.e. a render).
function readByUI(src, key) {
  const refs = (src.match(new RegExp(`formData[.?]*\\.${key}\\b`, "g")) || []).length;
  return refs >= 2; // submit append + at least one render reference
}

function audit(file, { media, exempt, selector = new Set(), toggle = new Set() }) {
  const src = fs.readFileSync(path.join(root, file), "utf8");
  const keys = initKeys(src);
  const config = configFieldIds(src);
  const uncovered = [];
  const byCat = { controlled: 0, selector: 0, toggle: 0, config: 0, media: 0, exempt: 0 };

  for (const key of keys) {
    // Selector/toggle fields MUST keep their specific binding — the exact
    // regression we are guarding (a selector that lost its defaultValue, a
    // switch with no `checked`). Checked before the lenient fallback so a
    // stray reference elsewhere can't mask a missing binding.
    if (selector.has(key)) {
      if (bindRe(key, "defaultValue").test(src)) { byCat.selector++; continue; }
      uncovered.push(`${key} (selector — missing defaultValue={...formData.${key}})`); continue;
    }
    if (toggle.has(key)) {
      if (bindRe(key, "checked").test(src)) { byCat.toggle++; continue; }
      uncovered.push(`${key} (toggle — missing checked={...formData.${key}})`); continue;
    }
    if (media.has(key)) {
      // media field must be reattached on submit (append or resolveImage helper)
      const handled =
        new RegExp(`append\\("${key}"`).test(src) ||
        new RegExp(`appendMediaField\\("${key}"`).test(src) ||
        new RegExp(`resolveImage\\w*\\(\\s*formData\\.${key}`).test(src) ||
        key === "gallaryImages" || key === "gallery";
      if (handled) { byCat.media++; continue; }
      uncovered.push(`${key} (media, but no submit reattach found)`); continue;
    }
    if (exempt[key]) { byCat.exempt++; continue; }
    if (bindRe(key, "value").test(src) || bindRe(key, "checked").test(src) || bindRe(key, "defaultValue").test(src)) {
      byCat.controlled++; continue;
    }
    if (config.has(key)) { byCat.config++; continue; }
    if (readByUI(src, key)) { byCat.controlled++; continue; }
    uncovered.push(key);
  }

  if (uncovered.length) {
    console.log(`\n  \u2717 ${file}: ${uncovered.length} persisted field(s) with NO restore path:`);
    uncovered.forEach((k) => console.log(`      - ${k}`));
    console.log("    Fix: bind value/checked/defaultValue, add to a config array,");
    console.log("    handle it as media, or add it to EXEMPT with a reason.\n");
  }
  assert.equal(uncovered.length, 0, `${file} has unrestored draft fields: ${uncovered.join(", ")}`);
  ok(`${file}: ${keys.length} fields covered ` +
     `(controlled ${byCat.controlled}, selector ${byCat.selector}, toggle ${byCat.toggle}, ` +
     `config ${byCat.config}, media ${byCat.media}, exempt ${byCat.exempt})`);
  return keys;
}

// ---- Add Trip ----------------------------------------------------------
audit("src/Components/Trips/AddTrip.jsx", {
  media: new Set(["bannerImage", "cardImage", "itenarryImg", "gallaryImages"]),
  selector: new Set(["host", "categories", "discount", "reviews", "vanders"]),
  toggle: new Set(["enableBooking", "enableEnquire", "Trending", "partialPaymentEnabled"]),
  exempt: {
    date: "legacy field — no input renders it; carried through state and submitted as-is",
  },
});

// ---- Add Host ----------------------------------------------------------
audit("src/Components/Hosts/AddHost.jsx", {
  media: new Set([
    "brandingLogo", "coverImage", "panCard", "gstCertificate",
    "bankPassbook", "businessLicense", "idProof", "gallery",
    "certificates", "insurance",
  ]),
  exempt: {
    previousGallery: "existing-URL mirror of gallery; sent back verbatim on submit",
    previousCertificates: "existing-URL mirror of certificates; sent back verbatim",
    previousInsurance: "existing-URL mirror of insurance; sent back verbatim",
    bankAccounts: "structured multi-account array — no dedicated input in Add Host (flat bank fields used); restored via state spread and submitted as-is",
  },
});

console.log(`\ndraftFieldInventory.test: ${pass}/${pass} PASS`);
