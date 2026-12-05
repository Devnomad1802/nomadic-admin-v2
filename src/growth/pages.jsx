// The nine Growth & Marketing section pages (Phase 2 corrected).
// Reads from the replaceable provider; demo fixtures are labeled; honesty guards
// enforced inline; no bare numbers hardcoded in components.
import React, { useMemo, useState } from "react";
import {
  Box, Grid, Stack, Typography, Chip, Button, TextField, MenuItem, Divider,
  Drawer, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Snackbar, Alert, Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useNavigate } from "react-router-dom";
import { GX, gxCard } from "./theme.js";
import { useGrowthData, integrationStatus, runIntegrationAction, GROWTH_MODE } from "./provider.js";
import { liveActions } from "./growthApi.js";
import {
  GrowthHeader, Kpi, SectionCard, DatedTrend, BarsChart, Funnel, StatusChip, MetricSelector, SelectFilter,
  IntegrationCard, SearchableTable, LoadingSkeleton, EmptyState, ErrorState, ConfigPending, UnavailableState,
  ToggleButton, ToggleButtonGroup,
} from "./ui.jsx";

function KpiGrid({ items, cols = 4 }) {
  return (
    <Grid container spacing={2} sx={{ mb: 2.5 }}>
      {items.map((k) => (
        <Grid item xs={6} sm={4} md={12 / cols} key={k.key}>
          <Tooltip title={k.def || ""} arrow placement="top" disableHoverListener={!k.def}>
            <Box><Kpi label={k.label} value={k.value} delta={k.delta} dir={k.dir} note={k.note} /></Box>
          </Tooltip>
        </Grid>
      ))}
    </Grid>
  );
}

function Page({ section, title, subtitle, range, setRange, children }) {
  const st = useGrowthData(section, { range });
  const [, force] = useState(0);
  return (
    <Box>
      <GrowthHeader
        title={title} subtitle={subtitle}
        range={range} onRange={setRange}
        source={st.source} available={st.available} lastUpdated={st.lastUpdated}
        onRefresh={() => force((n) => n + 1)}
        onExport={() => exportCsv(section, st.data)}
      />
      {st.loading ? <LoadingSkeleton />
        : st.error ? <ErrorState message={st.error} />
        : (GROWTH_MODE === "production" && !st.available) ? <UnavailableState what={title} />
        : children(st.data)}
    </Box>
  );
}

function exportCsv(section, data) {
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `growth-${section}-DEMO-export.json`; a.click();
    URL.revokeObjectURL(url);
  } catch (_) {}
}

const sevTone = { high: "err", med: "warn", low: "mut" };

// ---- 1. Overview ------------------------------------------------------------
export function OverviewPage() {
  const [range, setRange] = useState("28d");
  const nav = useNavigate();
  // Real integration health — same source as the Integrations page (no hardcoded
  // stub), so Overview and Integrations never contradict each other.
  const ih = useGrowthData("integrations");
  const integrations = Array.isArray(ih.data) ? ih.data : [];
  return (
    <Page section="overview" title="Growth Overview" subtitle="Acquisition, search visibility & conversion · current vs previous period" range={range} setRange={setRange}>
      {(d) => (
        <>
          <KpiGrid items={d.kpis} cols={4} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <SectionCard title="Website traffic — sessions / day">
                <DatedTrend data={d.trend} unit="sessions" name="Sessions" />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={4}>
              <SectionCard title="Acquisition channels (users)">
                <BarsChart data={d.channels} />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Top experiences"
                action={<LinkMore onClick={() => nav("/growth/conversions")} />}>
                <RankTable rows={d.topExperiences} cols={[["name", "Experience"], ["views", "Views"], ["bookings", "Bookings"], ["conv", "Conv."]]} />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Top destinations">
                <RankTable rows={d.topDestinations} cols={[["name", "Destination"], ["views", "Views"]]} />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Top hosts">
                <RankTable rows={d.topHosts} cols={[["name", "Host"], ["views", "Profile views"], ["experiences", "Experiences"]]} />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Top content">
                <RankTable rows={d.topContent} cols={[["name", "Content"], ["views", "Views"]]} />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Priority SEO issues">
                <Stack spacing={1}>
                  {d.issues.map((i) => (
                    <Stack key={i.id} direction="row" justifyContent="space-between" alignItems="center"
                      sx={{ cursor: "pointer", "&:hover": { opacity: 0.8 } }} onClick={() => nav(`/growth/${i.link}`)}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <StatusChip tone={sevTone[i.sev]} label={i.sev} />
                        <Typography sx={{ fontSize: 13, color: GX.ink }}>{i.title}</Typography>
                      </Stack>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Typography sx={{ fontSize: 12, color: GX.gray }}>{i.where}</Typography>
                        <ChevronRightIcon sx={{ fontSize: 16, color: GX.grayDim }} />
                      </Stack>
                    </Stack>
                  ))}
                </Stack>
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Integration health" action={<LinkMore onClick={() => nav("/growth/integrations")} />}>
                <Stack spacing={1}>
                  {integrations.length === 0 && (
                    <Typography sx={{ fontSize: 12.5, color: GX.grayDim }}>
                      {ih.loading ? "Loading integration status…" : "Integration status unavailable."}
                    </Typography>
                  )}
                  {integrations.map((it) => {
                    const s = integrationStatus(it.status);
                    return (
                      <Stack key={it.name} direction="row" justifyContent="space-between" alignItems="center">
                        <Typography sx={{ fontSize: 13, color: GX.ink }}>{it.name}</Typography>
                        <StatusChip tone={s.tone} label={s.label} />
                      </Stack>
                    );
                  })}
                </Stack>
              </SectionCard>
            </Grid>
          </Grid>
        </>
      )}
    </Page>
  );
}

function LinkMore({ onClick }) {
  return (
    <Button size="small" onClick={onClick} endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
      sx={{ textTransform: "none", fontSize: 12.5, fontWeight: 600, color: GX.rust }}>View</Button>
  );
}

function RankTable({ rows, cols }) {
  return (
    <Table size="small">
      <TableHead>
        <TableRow sx={{ "& th": { borderColor: GX.line, color: GX.gray, fontSize: 11.5, fontWeight: 700 } }}>
          {cols.map(([k, label], i) => <TableCell key={k} align={i === 0 ? "left" : "right"}>{label}</TableCell>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r, ri) => (
          <TableRow key={ri} sx={{ "& td": { borderColor: GX.line, fontSize: 13, color: GX.ink } }}>
            {cols.map(([k], i) => <TableCell key={k} align={i === 0 ? "left" : "right"}>{r[k]}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}


// ---- 2. Traffic -------------------------------------------------------------
export function TrafficPage() {
  const [range, setRange] = useState("28d");
  const [type, setType] = useState("all");
  const landingCols = [
    { key: "page", label: "Landing page" },
    { key: "type", label: "Content type" },
    { key: "sessions", label: "Sessions", numeric: true },
    { key: "eng", label: "Engagement rate" },
    { key: "conv", label: "Booking conv." },
  ];
  return (
    <Page section="traffic" title="Traffic Analytics" subtitle="Google Analytics 4 · historical follows the selected period; realtime is a separate window" range={range} setRange={setRange}>
      {(d) => {
        const rows = type === "all" ? d.landing : d.landing.filter((r) => r.type === type);
        return (
          <>
            <KpiGrid items={d.kpis} cols={4} />
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <SectionCard title="Realtime active users">
                  <Typography sx={{ fontSize: 40, fontWeight: 800, color: GX.rust }}>{d.realtime.active}</Typography>
                  <Typography sx={{ fontSize: 12, color: GX.grayDim }}>{d.realtime.window} · realtime, not historical</Typography>
                </SectionCard>
              </Grid>
              <Grid item xs={12} md={8}>
                <SectionCard title="Sessions trend — selected period">
                  <DatedTrend data={d.trend} unit="sessions" name="Sessions" height={200} />
                </SectionCard>
              </Grid>

              <Grid item xs={12} md={7}>
                <SectionCard title="Traffic acquisition (channels)">
                  <SimpleTable rows={d.acquisition} cols={[["channel", "Channel", "l"], ["users", "Users", "r"], ["sessions", "Sessions", "r"], ["eng", "Engagement", "r"]]} />
                </SectionCard>
              </Grid>
              <Grid item xs={12} md={5}>
                <SectionCard title="Devices (% of users)">
                  <BarsChart data={d.devices} colorByTone height={200} />
                </SectionCard>
              </Grid>

              <Grid item xs={12} md={7}>
                <SectionCard title="Top countries">
                  <SimpleTable rows={d.geoCountry} cols={[["country", "Country", "l"], ["users", "Users", "r"], ["sessions", "Sessions", "r"]]} />
                </SectionCard>
              </Grid>
              <Grid item xs={12} md={5}>
                <SectionCard title="Top cities">
                  <SimpleTable rows={d.geoCity} cols={[["city", "City", "l"], ["users", "Users", "r"]]} />
                </SectionCard>
              </Grid>

              <Grid item xs={12}>
                <SectionCard title="Landing pages"
                  action={<SelectFilter label="Content type" value={type} onChange={setType}
                    options={[{ value: "all", label: "All content" }, "Experiences", "Hosts", "Destinations", "Blogs", "Other"]} />}>
                  <SearchableTable columns={landingCols} rows={rows} searchKeys={["page", "type"]} initialSort={{ key: "sessions", dir: "desc" }}
                    renderCell={(k, row) => k === "sessions" ? row.sessions.toLocaleString() : row[k]} />
                  <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1.5 }}>{d.routeNote}</Typography>
                </SectionCard>
              </Grid>
            </Grid>
          </>
        );
      }}
    </Page>
  );
}

function SimpleTable({ rows, cols }) {
  return (
    <Table size="small">
      <TableHead>
        <TableRow sx={{ "& th": { borderColor: GX.line, color: GX.gray, fontSize: 11.5, fontWeight: 700 } }}>
          {cols.map(([k, label, a]) => <TableCell key={k} align={a === "r" ? "right" : "left"}>{label}</TableCell>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r, ri) => (
          <TableRow key={ri} sx={{ "& td": { borderColor: GX.line, fontSize: 13, color: GX.ink } }}>
            {cols.map(([k, , a]) => <TableCell key={k} align={a === "r" ? "right" : "left"}>{typeof r[k] === "number" ? r[k].toLocaleString() : r[k]}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// ---- 3. Search --------------------------------------------------------------
export function SearchPage() {
  const [range, setRange] = useState("28d");
  const [metric, setMetric] = useState("clicks");
  const [tab, setTab] = useState("queries");
  const series = { clicks: ["clicksSeries", "clicks"], impr: ["imprSeries", "impressions"], ctr: ["clicksSeries", "ctr proxy"], pos: ["posSeries", "position"] };
  const tabCols = {
    queries: [{ key: "query", label: "Query" }, { key: "clicks", label: "Clicks", numeric: true }, { key: "impr", label: "Impr.", numeric: true }, { key: "ctr", label: "CTR" }, { key: "pos", label: "Position", numeric: true }, { key: "opp", label: "Opportunity", sortable: false }],
    pages: [{ key: "page", label: "Page" }, { key: "clicks", label: "Clicks", numeric: true }, { key: "impr", label: "Impr.", numeric: true }, { key: "ctr", label: "CTR" }, { key: "pos", label: "Position", numeric: true }],
    countries: [{ key: "country", label: "Country" }, { key: "clicks", label: "Clicks", numeric: true }, { key: "impr", label: "Impr.", numeric: true }, { key: "ctr", label: "CTR" }, { key: "pos", label: "Position", numeric: true }],
    devices: [{ key: "device", label: "Device" }, { key: "clicks", label: "Clicks", numeric: true }, { key: "impr", label: "Impr.", numeric: true }, { key: "ctr", label: "CTR" }, { key: "pos", label: "Position", numeric: true }],
  };
  return (
    <Page section="search" title="Search Performance" subtitle="Search Console · average position is not a realtime ranking" range={range} setRange={setRange}>
      {(d) => {
        const [sKey, name] = series[metric];
        const unit = metric === "impr" ? "impressions" : metric === "pos" ? "avg position" : metric === "ctr" ? "ctr" : "clicks";
        return (
          <>
            <KpiGrid items={d.kpis} cols={4} />
            <SectionCard title="Trend" sx={{ mb: 2 }}
              action={<MetricSelector active={metric} onChange={setMetric} metrics={[{ key: "clicks", label: "Clicks" }, { key: "impr", label: "Impressions" }, { key: "ctr", label: "CTR" }, { key: "pos", label: "Position" }]} />}>
              <DatedTrend data={d[sKey]} unit={unit} name={name} color={metric === "pos" ? GX.purple : GX.blue} />
              {metric === "pos" && <Typography sx={{ fontSize: 11, color: GX.grayDim, mt: 0.5 }}>Lower is better for position.</Typography>}
            </SectionCard>
            <SectionCard title="Breakdown"
              action={<ToggleButtonGroup exclusive size="small" value={tab} onChange={(_, v) => v && setTab(v)}>
                {["queries", "pages", "countries", "devices"].map((t) => <ToggleButton key={t} value={t} sx={{ textTransform: "capitalize", fontSize: 12.5 }}>{t}</ToggleButton>)}
              </ToggleButtonGroup>}>
              <SearchableTable columns={tabCols[tab]} rows={d.tabs[tab]} searchKeys={[Object.keys(d.tabs[tab][0])[0]]} initialSort={{ key: "clicks", dir: "desc" }}
                renderCell={(k, row) => {
                  if (k === "clicks" || k === "impr") return row[k].toLocaleString();
                  if (k === "opp") return row.opp ? <StatusChip tone="info" label={d.opportunityRules[row.opp] ? row.opp.replace(/-/g, " ") : row.opp} /> : <Typography sx={{ fontSize: 12, color: GX.grayDim }}>—</Typography>;
                  return row[k];
                }} />
              <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                <Typography sx={{ fontSize: 11.5, color: GX.grayDim }}>Opportunity rules: {Object.entries(d.opportunityRules).map(([k, v]) => `${k.replace(/-/g, " ")} = ${v}`).join(" · ")}.</Typography>
                <Typography sx={{ fontSize: 11.5, color: GX.grayDim }}>{d.delayNote} No keyword volume or difficulty is shown (Search Console does not provide them).</Typography>
              </Stack>
            </SectionCard>
          </>
        );
      }}
    </Page>
  );
}

// ---- 4. Indexing ------------------------------------------------------------
export function IndexingPage() {
  const [range, setRange] = useState("28d");
  const [stateFilter, setStateFilter] = useState("all");
  const [url, setUrl] = useState("");
  const [drawerRow, setDrawerRow] = useState(null);
  const stateTone = { indexed: "ok", notIndexed: "warn", excluded: "mut", unknown: "mut" };
  const stateLabel = { indexed: "Indexed", notIndexed: "Not indexed", excluded: "Excluded (intentional)", unknown: "Unknown / uninspected" };
  const cols = [
    { key: "url", label: "URL" },
    { key: "state", label: "State" },
    { key: "verdict", label: "Verdict", sortable: false },
    { key: "inspected", label: "Inspected", sortable: false },
    { key: "_act", label: "", sortable: false },
  ];
  return (
    <Page section="indexing" title="Page Indexing" subtitle="Inspected URLs only — not Google's complete site-wide index report" range={range} setRange={setRange}>
      {(d) => {
        const rows = stateFilter === "all" ? d.rows : d.rows.filter((r) => r.state === stateFilter);
        return (
          <>
            <KpiGrid items={d.kpis} cols={4} />
            <SectionCard title="URL inspection" sx={{ mb: 2 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                <TextField size="small" fullWidth placeholder="https://www.nomadictownies.com/…" value={url} onChange={(e) => setUrl(e.target.value)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }} />
                <Button variant="contained" disableElevation disabled={!url.trim()}
                  onClick={() => setDrawerRow({ url: url.trim(), verdict: "Not inspected (demo)", coverage: "Unknown", canonical: "—", crawl: "—", inspected: "—", robots: "—", fetch: "—", state: "unknown" })}
                  sx={{ textTransform: "none", bgcolor: GX.rust, borderRadius: "10px", "&:hover": { bgcolor: GX.rustDeep } }}>Inspect</Button>
              </Stack>
              <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1 }}>Live URL Inspection runs after backend auth. Unknown is never reported as "not indexed". Intentional redirects are not SEO errors.</Typography>
            </SectionCard>

            <SectionCard title="Inspected URL inventory" sx={{ mb: 2 }}
              action={<SelectFilter label="State" value={stateFilter} onChange={setStateFilter} width={180}
                options={[{ value: "all", label: "All states" }, { value: "indexed", label: "Indexed" }, { value: "notIndexed", label: "Not indexed" }, { value: "excluded", label: "Excluded (intentional)" }, { value: "unknown", label: "Unknown" }]} />}>
              <SearchableTable columns={cols} rows={rows} searchKeys={["url", "verdict"]}
                renderCell={(k, row) => {
                  if (k === "state") return <StatusChip tone={stateTone[row.state]} label={stateLabel[row.state]} />;
                  if (k === "_act") return <Button size="small" onClick={() => setDrawerRow(row)} sx={{ textTransform: "none", fontSize: 12, color: GX.rust }}>Details</Button>;
                  return row[k];
                }} />
            </SectionCard>

            <Grid container spacing={2}>
              <Grid item xs={12} md={7}>
                <SectionCard title="Sitemaps">
                  <SimpleTable rows={d.sitemaps} cols={[["path", "Sitemap", "l"], ["lastRead", "Last read", "l"], ["discovered", "Discovered", "r"], ["errors", "Errors", "r"], ["status", "Status", "l"]]} />
                </SectionCard>
              </Grid>
              <Grid item xs={12} md={5}>
                <SectionCard title="Inspection history">
                  <SimpleTable rows={d.history} cols={[["when", "Date", "l"], ["url", "URL", "l"], ["verdict", "Verdict", "l"]]} />
                </SectionCard>
              </Grid>
            </Grid>

            <DetailDrawer open={!!drawerRow} onClose={() => setDrawerRow(null)} title="URL inspection result">
              {drawerRow && (
                <Stack spacing={1.25}>
                  <KV k="URL" v={drawerRow.url} />
                  <KV k="Indexing verdict" v={drawerRow.verdict} />
                  <KV k="Coverage" v={drawerRow.coverage} />
                  <KV k="Canonical" v={drawerRow.canonical} />
                  <KV k="Last crawl" v={drawerRow.crawl} />
                  <KV k="Inspected" v={drawerRow.inspected} />
                  <KV k="Robots.txt" v={drawerRow.robots} />
                  <KV k="Page fetch" v={drawerRow.fetch} />
                </Stack>
              )}
            </DetailDrawer>
          </>
        );
      }}
    </Page>
  );
}

function KV({ k, v }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2}>
      <Typography sx={{ fontSize: 12.5, color: GX.gray }}>{k}</Typography>
      <Typography sx={{ fontSize: 12.5, color: GX.ink, fontWeight: 600, textAlign: "right", wordBreak: "break-all" }}>{v}</Typography>
    </Stack>
  );
}

function DetailDrawer({ open, onClose, title, children }) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}
      PaperProps={{ sx: { width: { xs: "100%", sm: 420 }, p: 2.5 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 700, color: GX.ink }}>{title}</Typography>
        <IconButton size="small" onClick={onClose}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
      </Stack>
      {children}
    </Drawer>
  );
}

// ---- 5. Performance ---------------------------------------------------------
export function PerformancePage() {
  const [range, setRange] = useState("28d");
  const [strategy, setStrategy] = useState("mobile");
  const [sel, setSel] = useState("/experiences");
  const [custom, setCustom] = useState("");
  const [customErr, setCustomErr] = useState("");
  const [snack, setSnack] = useState("");
  const [diag, setDiag] = useState(null);
  const [liveResult, setLiveResult] = useState(null);
  const [running, setRunning] = useState(false);
  const scoreTone = { ok: GX.green, warn: GX.amber, err: "#B42318", mut: GX.gray };
  const isLive = GROWTH_MODE === "production";

  const fullUrl = (v) => (v.startsWith("http") ? v : `https://www.nomadictownies.com${v.startsWith("/") ? v : "/" + v}`);
  const runAudit = async () => {
    let target = fullUrl(custom || sel);
    try { new URL(target); setCustomErr(""); } catch { setCustomErr("Enter a valid URL or path."); return; }
    if (!isLive) { setSnack("Audit queued in demo — no live PageSpeed call is made in demo mode."); return; }
    // PageSpeed runs ONLY on this explicit action (never on load/filter change).
    setRunning(true); setLiveResult(null);
    try {
      const res = await liveActions.runPerformanceAudit(target, strategy);
      if (res.available === false) setSnack(res.message || "PageSpeed unavailable.");
      else setLiveResult(res.data);
    } catch (e) { setSnack(`PageSpeed audit failed: ${e.message}`); }
    finally { setRunning(false); }
  };

  return (
    <Page section="performance" title="Site Performance" subtitle="PageSpeed Insights (lab) · CrUX (field) kept separate · audits run on demand" range={range} setRange={setRange}>
      {(data) => {
        const d = liveResult || data; // live audit result overrides the shell
        return (
        <>
          <SectionCard title="Run audit" sx={{ mb: 2 }}>
            <Grid container spacing={1.5} alignItems="flex-start">
              <Grid item xs={12} sm={4}>
                <SelectFilter label="Known URL" value={sel} onChange={setSel} width="100%"
                  options={(d.urls && d.urls.length ? d.urls : ["/", "/experiences", "/hosts", "/destinations"]).map((u) => ({ value: u, label: u }))} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField size="small" fullWidth label="…or custom URL / path" value={custom} error={!!customErr} helperText={customErr}
                  onChange={(e) => { setCustom(e.target.value); setCustomErr(""); }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Stack direction="row" spacing={1}>
                  <ToggleButtonGroup exclusive size="small" value={strategy} onChange={(_, v) => v && setStrategy(v)}>
                    <ToggleButton value="mobile" sx={{ textTransform: "none", fontSize: 13 }}>Mobile</ToggleButton>
                    <ToggleButton value="desktop" sx={{ textTransform: "none", fontSize: 13 }}>Desktop</ToggleButton>
                  </ToggleButtonGroup>
                  <Button variant="contained" disableElevation onClick={runAudit} disabled={running}
                    sx={{ textTransform: "none", bgcolor: GX.rust, borderRadius: "10px", "&:hover": { bgcolor: GX.rustDeep } }}>{running ? "Running…" : "Run"}</Button>
                </Stack>
              </Grid>
            </Grid>
            <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1 }}>
              Tested: <b>{d.lastAudit?.url || "—"}</b> ({d.lastAudit?.strategy || strategy}) · last audit {d.lastAudit?.at || "—"}. {isLive ? "Audits run on demand (not on page load)." : "Demo results shown."}
            </Typography>
          </SectionCard>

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
              <SectionCard title="Lab metrics (Lighthouse)">
                <Stack spacing={1.25}>
                  {d.labMetrics.map((m) => (
                    <Stack key={m.l} direction="row" justifyContent="space-between" alignItems="center">
                      <Typography sx={{ fontSize: 13, color: GX.ink }}>{m.l}</Typography>
                      <StatusChip tone={m.chip} label={m.v} />
                    </Stack>
                  ))}
                </Stack>
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={6}>
              <SectionCard title="Field data (CrUX)">
                {d.fieldAvailable ? (
                  <Stack spacing={1.25}>
                    {d.field.map((m) => (
                      <Stack key={m.l} direction="row" justifyContent="space-between" alignItems="center">
                        <Typography sx={{ fontSize: 13, color: GX.ink }}>{m.l}</Typography>
                        <StatusChip tone={m.chip} label={m.v} />
                      </Stack>
                    ))}
                  </Stack>
                ) : <ConfigPending what="CrUX field data" />}
                <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1.5 }}>Field ≠ lab. "Insufficient field data" is shown where CrUX has no sample — never a zero.</Typography>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={7}>
              <SectionCard title="Diagnostics & recommendations">
                <Stack spacing={1.25}>
                  {d.diagnostics.map((g, i) => (
                    <Stack key={i} direction="row" justifyContent="space-between" alignItems="center"
                      sx={{ cursor: "pointer" }} onClick={() => setDiag(g)}>
                      <Box>
                        <Typography sx={{ fontSize: 13, color: GX.ink }}>{g.title}</Typography>
                        <Typography sx={{ fontSize: 11.5, color: GX.grayDim }}>{g.sub}</Typography>
                      </Box>
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <StatusChip tone={g.chip} label={g.chip === "err" ? "High" : "Medium"} />
                        <ChevronRightIcon sx={{ fontSize: 16, color: GX.grayDim }} />
                      </Stack>
                    </Stack>
                  ))}
                </Stack>
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={5}>
              <SectionCard title="URL comparison">
                <SimpleTable rows={d.comparison} cols={[["url", "URL", "l"], ["perf", "Perf", "r"], ["lcp", "LCP", "r"]]} />
              </SectionCard>
            </Grid>
          </Grid>

          <DetailDrawer open={!!diag} onClose={() => setDiag(null)} title={diag?.title || ""}>
            {diag && <Stack spacing={1.25}><KV k="Impact" v={diag.sub} /><Typography sx={{ fontSize: 13, color: GX.ink }}>{diag.detail}</Typography></Stack>}
          </DetailDrawer>
          <Snackbar open={!!snack} autoHideDuration={5000} onClose={() => setSnack("")} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
            <Alert severity="info" variant="filled" onClose={() => setSnack("")} sx={{ fontSize: 13 }}>{snack}</Alert>
          </Snackbar>
        </>
        );
      }}
    </Page>
  );
}

// ---- 6. Conversions ---------------------------------------------------------
export function ConversionsPage() {
  const [range, setRange] = useState("28d");
  return (
    <Page section="conversions" title="Conversions & Booking Funnel" subtitle="Backend-authoritative bookings · gross value separate from commission" range={range} setRange={setRange}>
      {(d) => (
        <>
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {Object.entries(d.rates || {}).map(([k, r]) => {
              // demo shape has num/den (real denominators); live shape has a
              // precomputed value (denominator not reconstructed from a ratio).
              const value = r.value != null
                ? r.value
                : (typeof r.num === "number" && r.den ? `${((r.num / r.den) * 100).toFixed(2)}%` : "—");
              const note = r.den
                ? `${r.num.toLocaleString()} ÷ ${r.den.toLocaleString()}`
                : (r.count != null ? `${r.count.toLocaleString()} confirmed` : r.def);
              return (
                <Grid item xs={12} sm={4} key={k}>
                  <Tooltip title={r.def} arrow placement="top"><Box>
                    <Kpi label={r.label} value={value} note={note} />
                  </Box></Tooltip>
                </Grid>
              );
            })}
          </Grid>
          <KpiGrid items={d.kpis} cols={4} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <SectionCard title="Booking funnel (single attributable cohort)">
                {Array.isArray(d.funnel) && d.funnel.length ? (
                  <>
                    <Funnel stages={d.funnel} />
                    <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1.5 }}>
                      One cohort, stage events: {d.funnel.map((s) => s.event).join(" → ")}. Confirmed payment is backend-authoritative.
                    </Typography>
                  </>
                ) : (
                  <Typography sx={{ fontSize: 13, color: GX.gray }}>
                    Funnel tracking is not configured yet, so stage percentages are not shown (no fabricated funnel). Confirmed bookings above are backend-authoritative.
                  </Typography>
                )}
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={5}>
              <SectionCard title="Conversion by channel">
                <SimpleTable rows={d.byChannel} cols={[["channel", "Channel", "l"], ["bookings", "Bookings", "r"], ["conv", "Conv.", "r"]]} />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={7}>
              <SectionCard title="Conversion by experience">
                <SimpleTable rows={d.byExperience} cols={[["name", "Experience", "l"], ["views", "Views", "r"], ["bookings", "Bookings", "r"], ["conv", "Conv.", "r"]]} />
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={5}>
              <SectionCard title="Bookings by destination">
                <SimpleTable rows={d.byDestination} cols={[["name", "Destination", "l"], ["bookings", "Bookings", "r"]]} />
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
    { key: "status", label: "Status" },
    { key: "source", label: "Source" },
    { key: "medium", label: "Medium" },
    { key: "clicks", label: "Outbound clicks", numeric: true },
    { key: "sessions", label: "GA4 sessions", numeric: true },
    { key: "bookings", label: "Bookings", numeric: true },
    { key: "spend", label: "Spend ₹", numeric: true },
  ];
  const statusTone = { active: "ok", paused: "warn", archived: "mut" };
  return (
    <Page section="campaigns" title="Campaigns" subtitle="UTM tracking & effectiveness · outbound clicks distinguished from GA4 sessions" range={range} setRange={setRange}>
      {(d) => (
        <>
          <UtmBuilder destinations={d.destinations} />
          <SectionCard title="Tracked campaigns" sx={{ mt: 2 }}>
            {!d.persisted && <Typography sx={{ fontSize: 11.5, color: "#9A6400", mb: 1 }}>Demo only — campaigns are not persisted. A real campaign model/API is specified in the backend integration doc (not built this phase).</Typography>}
            <SearchableTable columns={cols} rows={d.rows} searchKeys={["name", "source", "medium"]} initialSort={{ key: "bookings", dir: "desc" }}
              renderCell={(k, row) => {
                if (k === "status") return <StatusChip tone={statusTone[row.status]} label={row.status} />;
                if (["clicks", "sessions", "bookings", "spend"].includes(k)) return row[k].toLocaleString();
                return row[k];
              }} />
          </SectionCard>
        </>
      )}
    </Page>
  );
}

function UtmBuilder({ destinations = [] }) {
  const [f, setF] = useState({ url: destinations[0] ? `https://www.nomadictownies.com${destinations[0]}` : "https://www.nomadictownies.com/", source: "instagram", medium: "social", campaign: "", content: "", term: "" });
  const [copied, setCopied] = useState(false);
  const errs = {
    url: (() => { try { new URL(f.url); return ""; } catch { return "Invalid URL"; } })(),
    campaign: f.campaign.trim() ? "" : "Required",
    source: f.source.trim() ? "" : "Required",
    medium: f.medium.trim() ? "" : "Required",
  };
  const valid = !errs.url && !errs.campaign && !errs.source && !errs.medium;
  const built = useMemo(() => {
    if (!valid) return "";
    let u;
    try { u = new URL(f.url); } catch { return ""; }
    // preserve existing valid query params
    const p = u.searchParams;
    p.set("utm_source", f.source.trim());
    p.set("utm_medium", f.medium.trim());
    p.set("utm_campaign", f.campaign.trim());
    if (f.content.trim()) p.set("utm_content", f.content.trim());
    if (f.term.trim()) p.set("utm_term", f.term.trim());
    return u.toString();
  }, [f, valid]);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setCopied(false); };
  const copy = async () => { try { await navigator.clipboard.writeText(built); setCopied(true); } catch { setCopied(false); } };
  return (
    <SectionCard title="UTM link builder">
      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={8}>
          <SelectFilter label="Destination (published)" value={f.url} width="100%"
            onChange={(v) => set("url")({ target: { value: v.startsWith("http") ? v : `https://www.nomadictownies.com${v}` } })}
            options={destinations.map((d) => ({ value: `https://www.nomadictownies.com${d}`, label: d }))} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField size="small" fullWidth label="Destination URL" value={f.url} error={!!errs.url} helperText={errs.url} onChange={set("url")}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }} />
        </Grid>
        {[["source", "utm_source *"], ["medium", "utm_medium *"], ["campaign", "utm_campaign *"], ["content", "utm_content"], ["term", "utm_term"]].map(([k, label]) => (
          <Grid item xs={12} sm={k === "campaign" ? 4 : 2.4} key={k}>
            <TextField size="small" fullWidth label={label} value={f[k]} error={!!errs[k]} helperText={errs[k]} onChange={set(k)}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }} />
          </Grid>
        ))}
      </Grid>
      <Box sx={{ mt: 1.5, p: 1.5, bgcolor: GX.shell, borderRadius: "10px", border: `1px solid ${GX.line2}`, wordBreak: "break-all" }}>
        <Typography sx={{ fontSize: 12.5, color: built ? GX.ink : GX.grayDim, fontFamily: "monospace" }}>{built || "Complete required fields (*) to generate a valid link."}</Typography>
      </Box>
      <Button size="small" onClick={copy} disabled={!built}
        sx={{ mt: 1, textTransform: "none", bgcolor: GX.rust, color: "#fff", borderRadius: "10px", px: 2, "&:hover": { bgcolor: GX.rustDeep }, "&.Mui-disabled": { bgcolor: GX.line2, color: GX.grayDim } }}>
        {copied ? "Copied ✓" : "Copy link"}
      </Button>
    </SectionCard>
  );
}

// ---- 8. SEO Audit -----------------------------------------------------------
export function SeoAuditPage() {
  const [range, setRange] = useState("28d");
  const [sev, setSev] = useState("all");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [drawer, setDrawer] = useState(null);
  const [snack, setSnack] = useState(false);
  const nav = useNavigate();
  const statusTone = { Open: "err", "In review": "warn", Resolved: "ok" };
  const cols = [
    { key: "issue", label: "Issue" },
    { key: "sev", label: "Severity" },
    { key: "type", label: "Page type" },
    { key: "url", label: "Affected URL" },
    { key: "status", label: "Status" },
    { key: "checked", label: "Last checked", sortable: false },
    { key: "_act", label: "", sortable: false },
  ];
  return (
    <Page section="seo-audit" title="SEO Audit" subtitle="Evidence-based findings · demo history, not verified current issues" range={range} setRange={setRange}>
      {(d) => {
        let rows = d.rows;
        if (sev !== "all") rows = rows.filter((r) => r.sev === sev);
        if (type !== "all") rows = rows.filter((r) => r.type === type);
        if (status !== "all") rows = rows.filter((r) => r.status === status);
        return (
          <>
            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={4} md={2}><Kpi label="High" value={String(d.summary.high)} /></Grid>
              <Grid item xs={4} md={2}><Kpi label="Medium" value={String(d.summary.med)} /></Grid>
              <Grid item xs={4} md={2}><Kpi label="Low" value={String(d.summary.low)} /></Grid>
            </Grid>
            <SectionCard title="Findings"
              action={<Button size="small" startIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />} onClick={() => nav("/seo")}
                sx={{ textTransform: "none", fontSize: 12.5, color: GX.rust }}>Web SEO editor</Button>}>
              <Stack direction="row" spacing={1} sx={{ mb: 1.5 }} flexWrap="wrap" useFlexGap>
                <SelectFilter label="Severity" value={sev} onChange={setSev} options={[{ value: "all", label: "All" }, { value: "high", label: "High" }, { value: "med", label: "Medium" }, { value: "low", label: "Low" }]} />
                <SelectFilter label="Page type" value={type} onChange={setType} options={[{ value: "all", label: "All" }, "Experiences", "Hosts", "Blogs", "Other"]} />
                <SelectFilter label="Status" value={status} onChange={setStatus} options={[{ value: "all", label: "All" }, { value: "Open", label: "Open" }, { value: "In review", label: "In review" }, { value: "Resolved", label: "Resolved" }]} />
              </Stack>
              <SearchableTable columns={cols} rows={rows} searchKeys={["issue", "url"]} initialSort={{ key: "sev", dir: "asc" }}
                renderCell={(k, row) => {
                  if (k === "sev") return <StatusChip tone={sevTone[row.sev]} label={row.sev} />;
                  if (k === "status") return <StatusChip tone={statusTone[row.status] || "mut"} label={row.status} />;
                  if (k === "_act") return <Button size="small" onClick={() => setDrawer(row)} sx={{ textTransform: "none", fontSize: 12, color: GX.rust }}>Details</Button>;
                  return row[k];
                }} />
              <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 1.5 }}>{d.demoNote} Last run {d.lastRun}.</Typography>
            </SectionCard>

            <DetailDrawer open={!!drawer} onClose={() => setDrawer(null)} title={drawer?.issue || ""}>
              {drawer && (
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1}><StatusChip tone={sevTone[drawer.sev]} label={drawer.sev} /><StatusChip tone={statusTone[drawer.status] || "mut"} label={drawer.status} /></Stack>
                  <KV k="Affected URL" v={drawer.url} />
                  <KV k="Page type" v={drawer.type} />
                  <KV k="Last checked" v={drawer.checked} />
                  <Box><Typography sx={{ fontSize: 12, color: GX.gray, mb: 0.5 }}>Evidence</Typography><Typography sx={{ fontSize: 13, color: GX.ink, fontFamily: "monospace", bgcolor: GX.shell, p: 1, borderRadius: 1 }}>{drawer.evidence}</Typography></Box>
                  <Box><Typography sx={{ fontSize: 12, color: GX.gray, mb: 0.5 }}>Recommended fix</Typography><Typography sx={{ fontSize: 13, color: GX.ink }}>{drawer.fix}</Typography></Box>
                  <Button size="small" onClick={() => setSnack(true)} sx={{ textTransform: "none", bgcolor: GX.rust, color: "#fff", borderRadius: "8px", "&:hover": { bgcolor: GX.rustDeep } }}>Re-check URL</Button>
                </Stack>
              )}
            </DetailDrawer>
            <Snackbar open={snack} autoHideDuration={4000} onClose={() => setSnack(false)} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
              <Alert severity="info" variant="filled" onClose={() => setSnack(false)} sx={{ fontSize: 13 }}>Re-check queued in demo — the SEO audit engine is specified but not built this phase.</Alert>
            </Snackbar>
          </>
        );
      }}
    </Page>
  );
}

// ---- 9. Integrations --------------------------------------------------------
export function IntegrationsPage() {
  const [range, setRange] = useState(undefined);
  const [snack, setSnack] = useState("");
  const isLive = GROWTH_MODE === "production";
  const slugFor = (name) => {
    const n = name.toLowerCase();
    if (n.includes("analytics")) return "analytics";
    if (n.includes("search")) return "search";
    if (n.includes("pagespeed")) return "pagespeed";
    if (n.includes("crux")) return "crux";
    if (n.includes("booking")) return "booking";
    return n.split(" ")[0];
  };
  const testConn = async (name) => {
    if (!isLive) { setSnack(runIntegrationAction("Test connection", name).message); return; }
    try {
      const r = await liveActions.testIntegration(slugFor(name));
      setSnack(`${r.provider || name}: ${r.verified ? "verified connected" : (r.status || "not verified")}${r.lastSync ? ` · ${new Date(r.lastSync).toLocaleString()}` : ""}`);
    } catch (e) { setSnack(`${name}: ${e.message}`); }
  };
  return (
    <Page section="integrations" title="Integrations" subtitle="No 'Connected' without a verified live API response" range={range} setRange={setRange}>
      {(list) => (
        <>
          <ConfigPending what="Live Google & backend data sources" />
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {list.map((it) => {
              const s = integrationStatus(it.status);
              return (
                <Grid item xs={12} sm={6} md={4} key={it.name}>
                  <IntegrationCard name={it.name} purpose={it.purpose} statusLabel={s.label} tone={s.tone}
                    sync={it.sync || it.detail}
                    onTest={() => testConn(it.name)} />
                </Grid>
              );
            })}
          </Grid>
          <Typography sx={{ fontSize: 11.5, color: GX.grayDim, mt: 2 }}>
            Statuses reflect the real setup: GA4 / Search Console / PageSpeed credentials configured, server-side verification pending; CrUX not configured; booking reporting via the existing backend, verification pending. No synchronization timestamps are shown until a live response is verified. No credentials are entered here.
          </Typography>
          <Snackbar open={!!snack} autoHideDuration={5000} onClose={() => setSnack("")} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
            <Alert severity="warning" variant="filled" onClose={() => setSnack("")} sx={{ fontSize: 13 }}>{snack}</Alert>
          </Snackbar>
        </>
      )}
    </Page>
  );
}
