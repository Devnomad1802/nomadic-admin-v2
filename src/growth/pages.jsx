// The nine Growth & Marketing section pages. Each reads from the replaceable
// provider; demo fixtures are labeled, honesty guards are enforced inline.
import React, { useMemo, useState } from "react";
import { Box, Grid, Stack, Typography, Chip, Button, TextField, MenuItem, Link as MLink, Divider } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { GX, gxCard } from "./theme.js";
import { useGrowthData, integrationStatus } from "./provider.js";
import {
  GrowthHeader, Kpi, SectionCard, TrendChart, BarsChart, Funnel, StatusChip,
  IntegrationCard, SearchableTable, LoadingSkeleton, EmptyState, ErrorState,
  ConfigPending, ToggleButton, ToggleButtonGroup,
} from "./ui.jsx";

function KpiGrid({ items, cols = 4 }) {
  return (
    <Grid container spacing={2} sx={{ mb: 2.5 }}>
      {items.map((k) => (
        <Grid item xs={6} sm={4} md={12 / cols} key={k.key}>
          <Kpi label={k.label} value={k.value} delta={k.delta} dir={k.dir} note={k.note} />
        </Grid>
      ))}
    </Grid>
  );
}

// common wrapper handling loading / error / header
function Page({ section, title, subtitle, range, setRange, children }) {
  const st = useGrowthData(section, { range });
  const [, force] = useState(0);
  return (
    <Box>
      <GrowthHeader
        title={title} subtitle={subtitle}
        range={range} onRange={setRange}
        source={st.source} available={st.available}
        lastUpdated={st.lastUpdated}
        onRefresh={() => force((n) => n + 1)}
        onExport={() => exportCsv(section, st.data)}
      />
      {st.loading ? <LoadingSkeleton /> : st.error ? <ErrorState message={st.error} /> : children(st.data)}
    </Box>
  );
}

function exportCsv(section, data) {
  // Client-side CSV of the visible fixture — labeled as demo in the filename.
  try {
    const flat = JSON.stringify(data, null, 2);
    const blob = new Blob([flat], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `growth-${section}-demo.json`; a.click();
    URL.revokeObjectURL(url);
  } catch (_) { /* no-op */ }
}

// ---- 1. Overview ------------------------------------------------------------
export function OverviewPage() {
  const [range, setRange] = useState("28d");
  return (
    <Page section="overview" title="Growth Overview" subtitle="Acquisition, search visibility & conversion at a glance" range={range} setRange={setRange}>
      {(d) => (
        <>
          <KpiGrid items={d.kpis} cols={4} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <SectionCard title="Website & organic traffic trend">
                <TrendChart data={d.trend} label="sessions (k)" />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={4}>
              <SectionCard title="Acquisition channels">
                <BarsChart data={d.channels} />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Top experiences">
                <Stack spacing={1.25}>
                  {d.topPages.map((p) => (
                    <Stack key={p.page} direction="row" justifyContent="space-between" alignItems="center">
                      <Typography sx={{ fontSize: 13, color: GX.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "60%" }}>{p.page}</Typography>
                      <Typography sx={{ fontSize: 13, color: GX.gray }}>{p.clicks.toLocaleString()} · {p.ctr}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Priority SEO issues">
                <Stack spacing={1}>
                  {d.issues.map((i, k) => (
                    <Stack key={k} direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <StatusChip tone={i.sev === "high" ? "err" : "warn"} label={i.sev} />
                        <Typography sx={{ fontSize: 13, color: GX.ink }}>{i.title}</Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 12, color: GX.grayDim }}>{i.where}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </SectionCard>
            </Grid>
            <Grid item xs={12}>
              <SectionCard title="Integration health">
                <Grid container spacing={1.5}>
                  {d.integrations.map((it) => {
                    const s = integrationStatus(it.status);
                    return (
                      <Grid item xs={6} md={2.4} key={it.name}>
                        <Box sx={{ ...gxCard, p: 1.5 }}>
                          <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: GX.ink, mb: 0.75 }}>{it.name}</Typography>
                          <StatusChip tone={s.tone} label={s.label} />
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </SectionCard>
            </Grid>
          </Grid>
        </>
      )}
    </Page>
  );
}

// ---- 2. Traffic -------------------------------------------------------------
export function TrafficPage() {
  const [range, setRange] = useState("28d");
  const cols = [
    { key: "page", label: "Landing page" },
    { key: "type", label: "Type" },
    { key: "sessions", label: "Sessions", numeric: true },
    { key: "eng", label: "Engagement" },
    { key: "conv", label: "Conv." },
  ];
  const [type, setType] = useState("all");
  return (
    <Page section="traffic" title="Traffic Analytics" subtitle="Google Analytics 4 · realtime distinguished from historical" range={range} setRange={setRange}>
      {(d) => {
        const rows = type === "all" ? d.landing : d.landing.filter((r) => r.type === type);
        return (
          <>
            <KpiGrid items={d.kpis} cols={4} />
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <SectionCard title="Realtime active users">
                  <Typography sx={{ fontSize: 40, fontWeight: 800, color: GX.rust }}>{d.realtime}</Typography>
                  <Typography sx={{ fontSize: 12, color: GX.grayDim }}>Last 30 min · realtime (not historical)</Typography>
                </SectionCard>
              </Grid>
              <Grid item xs={12} md={8}>
                <SectionCard title="Device breakdown">
                  <BarsChart data={d.devices} colorByTone height={200} />
                </SectionCard>
              </Grid>
              <Grid item xs={12}>
                <SectionCard title="Landing pages"
                  action={
                    <TextField select size="small" value={type} onChange={(e) => setType(e.target.value)}
                      sx={{ minWidth: 150, "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }}>
                      {["all", "Experiences", "Hosts", "Destinations", "Blogs", "Other"].map((t) =>
                        <MenuItem key={t} value={t} sx={{ fontSize: 13 }}>{t === "all" ? "All content" : t}</MenuItem>)}
                    </TextField>
                  }>
                  <SearchableTable columns={cols} rows={rows} searchKeys={["page", "type"]} initialSort={{ key: "sessions", dir: "desc" }}
                    renderCell={(k, row) => k === "sessions" ? row.sessions.toLocaleString() : row[k]} />
                </SectionCard>
              </Grid>
            </Grid>
          </>
        );
      }}
    </Page>
  );
}

// ---- 3. Search --------------------------------------------------------------
export function SearchPage() {
  const [range, setRange] = useState("28d");
  const cols = [
    { key: "query", label: "Query" },
    { key: "clicks", label: "Clicks", numeric: true },
    { key: "impr", label: "Impr.", numeric: true },
    { key: "ctr", label: "CTR" },
    { key: "pos", label: "Position", numeric: true },
    { key: "opp", label: "Opportunity", sortable: false },
  ];
  return (
    <Page section="search" title="Search Performance" subtitle="Search Console · average position is not a realtime ranking" range={range} setRange={setRange}>
      {(d) => (
        <>
          <KpiGrid items={d.kpis} cols={4} />
          <SectionCard title="Clicks & impressions trend" sx={{ mb: 2 }}>
            <TrendChart data={d.trend} color={GX.blue} label="clicks (k)" />
          </SectionCard>
          <SectionCard title="Search queries">
            <SearchableTable columns={cols} rows={d.rows} searchKeys={["query"]} initialSort={{ key: "clicks", dir: "desc" }}
              renderCell={(k, row) => {
                if (k === "clicks" || k === "impr") return row[k].toLocaleString();
                if (k === "opp") return row.opp ? <StatusChip tone="info" label={row.opp} /> : <Typography sx={{ fontSize: 12, color: GX.grayDim }}>—</Typography>;
                return row[k];
              }} />
            <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1.5 }}>
              No keyword search volume, competitor rankings or difficulty are shown — Search Console does not provide them.
            </Typography>
          </SectionCard>
        </>
      )}
    </Page>
  );
}

// ---- 4. Indexing ------------------------------------------------------------
export function IndexingPage() {
  const [range, setRange] = useState("28d");
  const [url, setUrl] = useState("");
  const [inspected, setInspected] = useState(null);
  const cols = [
    { key: "url", label: "URL" },
    { key: "status", label: "Status" },
    { key: "canonical", label: "Canonical", sortable: false },
    { key: "crawl", label: "Last crawl", sortable: false },
  ];
  const chipTone = { ok: "ok", warn: "warn", err: "err", mut: "mut" };
  return (
    <Page section="indexing" title="Page Indexing" subtitle="Individually inspected URLs only — not a site-wide index count" range={range} setRange={setRange}>
      {(d) => (
        <>
          <KpiGrid items={d.kpis} cols={4} />
          <SectionCard title="URL inspection" sx={{ mb: 2 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
              <TextField size="small" fullWidth placeholder="https://www.nomadictownies.com/…" value={url}
                onChange={(e) => setUrl(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }} />
              <Button variant="contained" disableElevation onClick={() => setInspected(url.trim() || "—")}
                sx={{ textTransform: "none", bgcolor: GX.rust, borderRadius: "10px", "&:hover": { bgcolor: GX.rustDeep } }}>
                Inspect
              </Button>
            </Stack>
            {inspected && (
              <Box sx={{ mt: 2, p: 2, bgcolor: GX.shell, borderRadius: "12px", border: `1px dashed ${GX.line2}` }}>
                <Typography sx={{ fontSize: 13, color: GX.ink }}><b>{inspected}</b></Typography>
                <Typography sx={{ fontSize: 12.5, color: GX.gray, mt: 0.5 }}>
                  Demo inspection — live Search Console URL inspection runs after backend auth is configured.
                  Status will read as the API returns it; unknown is never reported as "not indexed".
                </Typography>
              </Box>
            )}
          </SectionCard>
          <SectionCard title="Inspected URL inventory">
            <SearchableTable columns={cols} rows={d.rows} searchKeys={["url", "status"]}
              renderCell={(k, row) => k === "status" ? <StatusChip tone={chipTone[row.chip]} label={row.status} /> : row[k]} />
          </SectionCard>
        </>
      )}
    </Page>
  );
}

// ---- 5. Performance ---------------------------------------------------------
export function PerformancePage() {
  const [range, setRange] = useState("28d");
  const [strategy, setStrategy] = useState("mobile");
  const scoreTone = { ok: GX.green, warn: GX.amber, err: "#B42318", mut: GX.gray };
  return (
    <Page section="performance" title="Site Performance" subtitle="PageSpeed Insights · lab data distinguished from field data" range={range} setRange={setRange}>
      {(d) => (
        <>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <ToggleButtonGroup exclusive size="small" value={strategy} onChange={(_, v) => v && setStrategy(v)}>
              <ToggleButton value="mobile" sx={{ textTransform: "none", fontSize: 13 }}>Mobile</ToggleButton>
              <ToggleButton value="desktop" sx={{ textTransform: "none", fontSize: 13 }}>Desktop</ToggleButton>
            </ToggleButtonGroup>
          </Stack>
          <Grid container spacing={2} sx={{ mb: 1 }}>
            {d.scores.map((s) => (
              <Grid item xs={6} md={3} key={s.l}>
                <Box sx={{ ...gxCard, textAlign: "center" }}>
                  <Typography sx={{ fontSize: 34, fontWeight: 800, color: scoreTone[s.chip] }}>{s.v}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: GX.gray }}>{s.l}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <SectionCard title="Core Web Vitals (field)">
                <Stack spacing={1.25}>
                  {d.vitals.map((v) => (
                    <Stack key={v.l} direction="row" justifyContent="space-between" alignItems="center">
                      <Typography sx={{ fontSize: 13, color: GX.ink }}>{v.l}</Typography>
                      <StatusChip tone={v.chip} label={v.v} />
                    </Stack>
                  ))}
                </Stack>
                <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1.5 }}>
                  "Insufficient field data" is shown where CrUX has no sample — never a zero score.
                </Typography>
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Diagnostics (lab)">
                <Stack spacing={1.25}>
                  {d.diagnostics.map((g, i) => (
                    <Stack key={i} direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography sx={{ fontSize: 13, color: GX.ink }}>{g.title}</Typography>
                        <Typography sx={{ fontSize: 11.5, color: GX.grayDim }}>{g.sub}</Typography>
                      </Box>
                      <StatusChip tone={g.chip} label={g.chip === "err" ? "High" : "Medium"} />
                    </Stack>
                  ))}
                </Stack>
              </SectionCard>
            </Grid>
          </Grid>
        </>
      )}
    </Page>
  );
}

// ---- 6. Conversions ---------------------------------------------------------
export function ConversionsPage() {
  const [range, setRange] = useState("28d");
  return (
    <Page section="conversions" title="Conversions & Booking Funnel" subtitle="Backend-authoritative bookings · booking value separate from commission" range={range} setRange={setRange}>
      {(d) => (
        <>
          <KpiGrid items={d.kpis} cols={4} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <SectionCard title="Booking funnel">
                <Funnel stages={d.funnel} />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={5}>
              <SectionCard title="Notes">
                <Stack spacing={1.25}>
                  <Typography sx={{ fontSize: 13, color: GX.gray }}>• Confirmed bookings come from the backend, not analytics estimates.</Typography>
                  <Typography sx={{ fontSize: 13, color: GX.gray }}>• Attributed booking value is gross and is reported separately from NT commission.</Typography>
                  <Typography sx={{ fontSize: 13, color: GX.gray }}>• Funnel stages map to tracking events documented in the backend integration spec.</Typography>
                </Stack>
              </SectionCard>
            </Grid>
          </Grid>
        </>
      )}
    </Page>
  );
}

// ---- 7. Campaigns -----------------------------------------------------------
export function CampaignsPage() {
  const [range, setRange] = useState("28d");
  const cols = [
    { key: "name", label: "Campaign" },
    { key: "sm", label: "Source / Medium" },
    { key: "clicks", label: "Clicks", numeric: true },
    { key: "sessions", label: "Sessions", numeric: true },
    { key: "bookings", label: "Bookings", numeric: true },
  ];
  return (
    <Page section="campaigns" title="Campaigns" subtitle="UTM tracking & marketing effectiveness" range={range} setRange={setRange}>
      {(d) => (
        <>
          <UtmBuilder />
          <SectionCard title="Tracked campaigns" sx={{ mt: 2 }}>
            <SearchableTable columns={cols} rows={d.rows} searchKeys={["name", "sm"]} initialSort={{ key: "bookings", dir: "desc" }}
              renderCell={(k, row) => ["clicks", "sessions", "bookings"].includes(k) ? row[k].toLocaleString() : row[k]} />
          </SectionCard>
        </>
      )}
    </Page>
  );
}

function UtmBuilder() {
  const [f, setF] = useState({ url: "https://www.nomadictownies.com/", source: "instagram", medium: "social", campaign: "" });
  const [copied, setCopied] = useState(false);
  const built = useMemo(() => {
    if (!f.url) return "";
    const p = new URLSearchParams();
    if (f.source) p.set("utm_source", f.source);
    if (f.medium) p.set("utm_medium", f.medium);
    if (f.campaign) p.set("utm_campaign", f.campaign);
    const sep = f.url.includes("?") ? "&" : "?";
    const qs = p.toString();
    return qs ? `${f.url}${sep}${qs}` : f.url;
  }, [f]);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setCopied(false); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(built); setCopied(true); } catch (_) { setCopied(false); }
  };
  return (
    <SectionCard title="UTM link builder">
      <Grid container spacing={1.5}>
        {[["url", "Destination URL"], ["source", "Source"], ["medium", "Medium"], ["campaign", "Campaign name"]].map(([k, label]) => (
          <Grid item xs={12} sm={k === "url" ? 12 : 4} key={k}>
            <TextField size="small" fullWidth label={label} value={f[k]} onChange={set(k)}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }} />
          </Grid>
        ))}
      </Grid>
      <Box sx={{ mt: 1.5, p: 1.5, bgcolor: GX.shell, borderRadius: "10px", border: `1px solid ${GX.line2}`, wordBreak: "break-all" }}>
        <Typography sx={{ fontSize: 12.5, color: GX.ink, fontFamily: "monospace" }}>{built || "—"}</Typography>
      </Box>
      <Button size="small" onClick={copy} disabled={!built}
        sx={{ mt: 1, textTransform: "none", bgcolor: GX.rust, color: "#fff", borderRadius: "10px", px: 2, "&:hover": { bgcolor: GX.rustDeep } }}>
        {copied ? "Copied ✓" : "Copy link"}
      </Button>
    </SectionCard>
  );
}

// ---- 8. SEO Audit -----------------------------------------------------------
export function SeoAuditPage() {
  const [range, setRange] = useState("28d");
  const cols = [
    { key: "issue", label: "Issue" },
    { key: "sev", label: "Severity" },
    { key: "url", label: "Location" },
    { key: "status", label: "Status" },
  ];
  const sevTone = { high: "err", med: "warn", low: "mut" };
  const statusTone = { Open: "err", "In review": "warn", Resolved: "ok" };
  return (
    <Page section="seo-audit" title="SEO Audit" subtitle="Locally audited issues · explainable & data-dependent" range={range} setRange={setRange}>
      {(d) => (
        <>
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            <Grid item xs={6} md={3}><Kpi label="High severity" value={String(d.summary.high)} note="Open" /></Grid>
            <Grid item xs={6} md={3}><Kpi label="Medium severity" value={String(d.summary.med)} note="Open / review" /></Grid>
          </Grid>
          <SectionCard title="Issues">
            <SearchableTable columns={cols} rows={d.rows} searchKeys={["issue", "url"]} initialSort={{ key: "sev", dir: "asc" }}
              renderCell={(k, row) => {
                if (k === "sev") return <StatusChip tone={sevTone[row.sev]} label={row.sev} />;
                if (k === "status") return <StatusChip tone={statusTone[row.status] || "mut"} label={row.status} />;
                return row[k];
              }} />
          </SectionCard>
        </>
      )}
    </Page>
  );
}

// ---- 9. Integrations --------------------------------------------------------
export function IntegrationsPage() {
  const [range, setRange] = useState(undefined);
  return (
    <Page section="integrations" title="Integrations" subtitle="Status never reads 'Connected' unless genuinely verified" range={range} setRange={setRange}>
      {(list) => (
        <>
          <ConfigPending what="Live Google & backend data sources" />
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {list.map((it) => {
              const s = integrationStatus(it.status);
              return (
                <Grid item xs={12} sm={6} md={4} key={it.name}>
                  <IntegrationCard name={it.name} purpose={it.purpose} statusLabel={s.label} tone={s.tone} sync={it.sync}
                    onTest={() => alertConfig(it.name)} />
                </Grid>
              );
            })}
          </Grid>
          <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 2 }}>
            Test actions report configuration-pending. No successful live connection is simulated. No credentials are entered here.
          </Typography>
        </>
      )}
    </Page>
  );
}

function alertConfig(name) {
  // Honest: Test connection cannot verify a live source in this phase.
  // A real deployment replaces this with a backend verification call.
  // eslint-disable-next-line no-console
  console.info(`[Growth] "${name}" test → configuration pending (no live call in interface phase).`);
}
