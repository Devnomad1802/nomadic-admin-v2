// Offline unit test for draft snapshot helpers:  node test/draftSnapshot.test.mjs
import assert from "node:assert";
import { stripAndCollectFiles, setAtPath, applyMedia, nullifyFilePlaceholders, snapshotSignature, draftLabel } from "../src/utils/draftSnapshot.js";

class FakeFile { constructor(name, size, type) { this.name = name; this.size = size; this.type = type; } }
globalThis.File = FakeFile;
let n = 0; const ok = (m) => { n++; console.log(`  ✓ ${m}`); };

const f1 = new FakeFile("aadhaarFront.jpg", 1234, "image/jpeg");
const f2 = new FakeFile("g.png", 10, "image/png");
const state = { hostName: "Asha", bank: { passbook: f1 }, gallery: [{ image: f2 }, { image: "https://cdn/x.jpg" }], count: 0, flag: false, note: "" };

const { snapshot, files } = stripAndCollectFiles(state);
assert.equal(files.length, 2);
assert.ok(files.find((x) => x.path === "bank.passbook" && x.private === true));
assert.ok(files.find((x) => x.path === "gallery[0].image" && x.private === false));
ok("stripAndCollectFiles lifts Files, flags sensitive fields private");
assert.equal(snapshot.count, 0); assert.equal(snapshot.flag, false); assert.equal(snapshot.note, "");
assert.equal(snapshot.gallery[1].image, "https://cdn/x.jpg");
assert.ok(snapshot.bank.passbook.__draftFile);
ok("snapshot preserves 0/false/empty/url and leaves placeholders for Files");

const r = setAtPath(state, "gallery[0].image", "REPLACED");
assert.equal(r.gallery[0].image, "REPLACED");
assert.ok(state.gallery[0].image instanceof FakeFile);
ok("setAtPath is immutable (original untouched)");

const media = [
  { _id: "m1", field: "bank.passbook", previewUrl: "/p/m1", originalName: "aadhaarFront.jpg", isPrivate: true },
  { _id: "m2", field: "gallery[0].image", previewUrl: "https://cdn/g.png", originalName: "g.png" },
];
// Trip-style: media mapped to plain URL strings; Host-style: {url,isUrl}.
const restoredStr = applyMedia(snapshot, media, (m) => m.previewUrl);
assert.equal(restoredStr.bank.passbook, "/p/m1");
assert.equal(restoredStr.gallery[0].image, "https://cdn/g.png");
ok("applyMedia slots URL strings at the right paths (Trip shape)");

const restoredObj = applyMedia(snapshot, media, (m) => ({ url: m.previewUrl, isUrl: true }));
assert.equal(restoredObj.bank.passbook.url, "/p/m1");
assert.equal(restoredObj.bank.passbook.isUrl, true);
ok("applyMedia slots {url,isUrl} (Host shape)");

// A placeholder with no matching media comes back null, not a broken object.
const orphan = stripAndCollectFiles({ banner: new FakeFile("b.jpg", 1, "image/jpeg") }).snapshot;
assert.equal(nullifyFilePlaceholders(orphan).banner, null);
assert.equal(applyMedia(orphan, [], (m) => m.previewUrl).banner, null);
ok("nullifyFilePlaceholders clears un-uploaded file placeholders to null");

assert.equal(snapshotSignature(state), snapshotSignature(state));
const state2 = { ...state, hostName: "Ben" };
assert.notEqual(snapshotSignature(state), snapshotSignature(state2));
ok("snapshotSignature is stable and change-sensitive");

assert.equal(draftLabel("   ", "Untitled host"), "Untitled host");
assert.equal(draftLabel(" Asha ", "x"), "Asha");
ok("draftLabel falls back for blank values");

console.log(`\ndraftSnapshot.test: ${n}/${n} PASS`);
