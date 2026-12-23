// Offline unit test for hasCustomSeo:  node test/seoCustom.test.mjs
import assert from "node:assert";
import { hasCustomSeo, generateSeoTitle, generateSlug, generateMetaDescription } from "../src/utils/seoUtils.js";

let n = 0; const ok = (m) => { n++; console.log(`  ✓ ${m}`); };
const base = { title: "Thailand, Slowly: 11 Days, Just 10 of Us", location: "Phuket", categories: ["INTERNATIONAL"] };
const auto = {
  ...base,
  seoTitle: generateSeoTitle(base.title),
  seoSlug: generateSlug(base.title),
  metaDescription: generateMetaDescription(base.title, base.location, base.categories),
};

assert.equal(hasCustomSeo({ ...base, seoTitle: "", seoSlug: "", metaDescription: "" }), false);
ok("empty SEO is not custom");
assert.equal(hasCustomSeo(auto), false);
ok("auto-generated SEO is not custom");
assert.equal(hasCustomSeo({ ...auto, seoTitle: "Thailand Group Trip from India: Phuket, Koh Phangan & Krabi" }), true);
ok("a typed SEO title is custom");
assert.equal(hasCustomSeo({ ...auto, metaDescription: "Small Thailand group trip from India." }), true);
ok("a typed meta description is custom");
assert.equal(hasCustomSeo({ ...auto, seoSlug: "thailand-group-trip" }), true);
ok("a typed slug is custom");
assert.equal(hasCustomSeo(null), false);
ok("no data is not custom");
console.log(`${n} checks passed`);
