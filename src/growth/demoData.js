// Centralized DEMO fixtures for the Growth & Marketing module.
// Every value here is illustrative sample data — NO real customer PII, NO real
// business metrics. The provider labels any page fed from here as "Demo data".
// Swap the provider's source to a live backend service later without touching
// the page components.

export const overview = {
  kpis: [
    { key: "users", label: "Active users", value: "18,420", delta: "+12.4%", dir: "up", icon: "users", measured: true },
    { key: "sessions", label: "Sessions", value: "24,880", delta: "+8.1%", dir: "up", icon: "sessions", measured: true },
    { key: "clicks", label: "Organic clicks", value: "9,340", delta: "-3.2%", dir: "down", icon: "click", measured: true },
    { key: "impr", label: "Search impressions", value: "412,900", delta: "+15.0%", dir: "up", icon: "eye", measured: true },
    { key: "ctr", label: "Avg. search CTR", value: "2.26%", delta: "+0.2 pts", dir: "up", icon: "pct", measured: true },
    { key: "pos", label: "Avg. position", value: "14.8", delta: "1.3 better", dir: "up", icon: "pos", measured: true },
    { key: "bookings", label: "Confirmed bookings", value: "142", note: "Backend-authoritative", icon: "book", measured: true },
    { key: "conv", label: "Booking conversion", value: "0.77%", note: "Bookings ÷ sessions", icon: "conv", measured: true },
  ],
  trend: [12, 14, 13, 16, 18, 17, 20, 19, 22, 21, 24, 23, 26, 25],
  channels: [
    { l: "Organic", v: 9340 }, { l: "Direct", v: 6100 }, { l: "Referral", v: 3200 }, { l: "Social", v: 2600 }, { l: "Email", v: 1400 },
  ],
  topPages: [
    { page: "/experiences/banaras-unscripted", clicks: 1820, ctr: "3.1%", share: 82 },
    { page: "/hosts/saloni-soni", clicks: 1240, ctr: "4.0%", share: 56 },
    { page: "/experiences/andaman-paradise", clicks: 980, ctr: "2.4%", share: 44 },
    { page: "/blog/explore-ladakh", clicks: 760, ctr: "1.9%", share: 34 },
  ],
  issues: [
    { sev: "high", title: "Missing meta descriptions", where: "12 experience pages" },
    { sev: "high", title: "LCP slow on mobile", where: "/experiences" },
    { sev: "med", title: "Thin content", where: "4 host profiles" },
    { sev: "med", title: "Broken internal link", where: "/blog/old-andaman" },
  ],
  integrations: [
    { name: "Google Analytics 4", status: "connected" },
    { name: "Search Console", status: "connected" },
    { name: "PageSpeed Insights", status: "stale" },
    { name: "CrUX field data", status: "not_configured" },
    { name: "Backend (bookings)", status: "auth_pending" },
  ],
};

export const traffic = {
  kpis: [
    { key: "active", label: "Active users", value: "3,120", note: "Realtime", icon: "users" },
    { key: "new", label: "New users", value: "11,980", delta: "+14%", dir: "up", icon: "users" },
    { key: "eng", label: "Engagement rate", value: "58.4%", delta: "+1.1 pts", dir: "up", icon: "pct" },
    { key: "sess", label: "Avg. session", value: "2m 48s", icon: "eye" },
  ],
  realtime: 312,
  devices: [{ l: "Mobile", v: 61, c: "green" }, { l: "Desktop", v: 34, c: "blue" }, { l: "Tablet", v: 5, c: "amber" }],
  landing: [
    { page: "/", type: "Other", sessions: 8200, eng: "62%", conv: "1.1%" },
    { page: "/experiences", type: "Experiences", sessions: 4100, eng: "55%", conv: "1.9%" },
    { page: "/hosts/saloni-soni", type: "Hosts", sessions: 2050, eng: "71%", conv: "2.4%" },
    { page: "/blog/explore-ladakh", type: "Blogs", sessions: 1300, eng: "48%", conv: "0.3%" },
    { page: "/experiences/andaman", type: "Destinations", sessions: 980, eng: "59%", conv: "1.4%" },
  ],
};

export const search = {
  kpis: [
    { key: "clicks", label: "Clicks", value: "9,340", delta: "-3.2%", dir: "down", icon: "click" },
    { key: "impr", label: "Impressions", value: "412,900", delta: "+15%", dir: "up", icon: "eye" },
    { key: "ctr", label: "CTR", value: "2.26%", delta: "+0.2 pts", dir: "up", icon: "pct" },
    { key: "pos", label: "Avg. position", value: "14.8", delta: "improved", dir: "up", icon: "pos" },
  ],
  trend: [8, 9, 8.5, 10, 11, 10.5, 12, 11.5, 13, 12.5, 14, 13.5, 15, 14.8],
  rows: [
    { query: "banaras unscripted", clicks: 820, impr: 9200, ctr: "8.9%", pos: 4.2, opp: "" },
    { query: "kamshet paragliding", clicks: 540, impr: 22000, ctr: "2.4%", pos: 11.0, opp: "Low CTR" },
    { query: "andaman trip package", clicks: 310, impr: 41000, ctr: "0.8%", pos: 18.4, opp: "Low CTR · high impr." },
    { query: "solo travel india", clicks: 120, impr: 38000, ctr: "0.3%", pos: 27.1, opp: "Rank opportunity" },
  ],
};

export const indexing = {
  kpis: [
    { key: "idx", label: "Indexed (inspected)", value: "184", icon: "book" },
    { key: "exc", label: "Excluded", value: "23", note: "with reason", icon: "warn" },
    { key: "unk", label: "Unknown", value: "9", note: "Unknown ≠ not indexed", icon: "q" },
    { key: "sm", label: "In sitemap", value: "201", icon: "list" },
  ],
  rows: [
    { url: "/experiences/banaras-unscripted", status: "Indexed", chip: "ok", canonical: "Self", crawl: "2d ago" },
    { url: "/hosts/saloni-soni", status: "Indexed", chip: "ok", canonical: "Self", crawl: "1d ago" },
    { url: "/experiences/andaman-paradise", status: "Crawled, not indexed", chip: "warn", canonical: "Self", crawl: "5d ago" },
    { url: "/blog/old-andaman", status: "Excluded · redirect", chip: "err", canonical: "/blog/explore-andaman", crawl: "11d ago" },
    { url: "/preview/xyz", status: "Unknown", chip: "mut", canonical: "—", crawl: "—" },
  ],
};

export const performance = {
  scores: [
    { l: "Performance", v: 68, chip: "warn" }, { l: "Accessibility", v: 94, chip: "ok" },
    { l: "Best practices", v: 92, chip: "ok" }, { l: "SEO", v: 98, chip: "ok" },
  ],
  vitals: [
    { l: "LCP", v: "2.9s", chip: "warn" }, { l: "INP", v: "180ms", chip: "ok" },
    { l: "CLS", v: "0.04", chip: "ok" }, { l: "TTFB", v: "Insufficient field data", chip: "mut" },
  ],
  diagnostics: [
    { title: "Reduce unused JavaScript", sub: "Est. −0.6s LCP", chip: "warn" },
    { title: "Serve images in next-gen formats", sub: "18 images", chip: "warn" },
    { title: "Properly size images", sub: "Hero on mobile", chip: "err" },
  ],
};

export const conversions = {
  kpis: [
    { key: "conv", label: "Conversion rate", value: "1.1%", note: "Confirmed ÷ views", icon: "conv" },
    { key: "book", label: "Confirmed bookings", value: "142", note: "Backend-authoritative · excludes test/unpaid", icon: "book" },
    { key: "val", label: "Attributed booking value", value: "₹18.4L", note: "Gross", icon: "rupee" },
    { key: "comm", label: "NT commission", value: "₹2.9L", note: "Separate from booking value", icon: "pct" },
  ],
  funnel: [
    { stage: "Experience view", n: 12400, pct: 100 },
    { stage: "Batch selected", n: 6200, pct: 50 },
    { stage: "Booking started", n: 2480, pct: 20 },
    { stage: "Checkout", n: 880, pct: 7.1 },
    { stage: "Confirmed payment", n: 142, pct: 1.1 },
  ],
};

export const campaigns = {
  rows: [
    { name: "banaras_dec", sm: "instagram / social", clicks: 1240, sessions: 980, bookings: 18, cat: "Instagram" },
    { name: "ladakh_launch", sm: "newsletter / email", clicks: 620, sessions: 560, bookings: 9, cat: "Email" },
    { name: "andaman_promo", sm: "google / organic", clicks: 410, sessions: 380, bookings: 6, cat: "Organic content" },
  ],
};

export const seoAudit = {
  summary: { high: 3, med: 6 },
  rows: [
    { issue: "Missing meta description", sev: "high", url: "/experiences/andaman-paradise", status: "Open" },
    { issue: "Duplicate title tag", sev: "high", url: "2 host pages", status: "Open" },
    { issue: "Image missing alt text", sev: "med", url: "/blog/explore-ladakh", status: "Open" },
    { issue: "Canonical mismatch", sev: "med", url: "/experiences?sort=", status: "In review" },
    { issue: "Legacy 404", sev: "high", url: "/all-packages", status: "Open" },
    { issue: "H1 missing", sev: "low", url: "/careers", status: "Resolved" },
  ],
};

export const integrations = [
  { name: "Google Analytics 4", purpose: "GA4 property · traffic & engagement", status: "connected", sync: "Last sync 14m ago" },
  { name: "Search Console", purpose: "Clicks, impressions, index status", status: "connected", sync: "Last sync 1h ago" },
  { name: "PageSpeed Insights", purpose: "Lighthouse lab scores", status: "stale", sync: "Last success 3d ago · quota warning" },
  { name: "CrUX", purpose: "Core Web Vitals field data", status: "not_configured", sync: "Separate auth pending" },
  { name: "Backend (bookings)", purpose: "Confirmed bookings · conversions", status: "auth_pending", sync: "Live tests pending" },
];
