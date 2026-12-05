// Shared Growth & Marketing UI primitives. Built on the admin's existing stack
// (MUI 5 + Recharts). Module-scoped styling via GX tokens — no global theme edits.
import React, { useMemo, useState } from "react";
import {
  Box, Stack, Typography, Chip, IconButton, Button, TextField, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TableSortLabel, TablePagination, InputAdornment, Skeleton, Tooltip,
  ToggleButton, ToggleButtonGroup, Divider,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip as RTooltip, Legend, Cell,
} from "recharts";
import { GX, gxCard } from "./theme.js";
import { RANGE_OPTIONS, sourceLabel } from "./provider.js";

// ---- Demo badge -------------------------------------------------------------
export function DemoBadge({ source = "demo", available = false }) {
  const label = sourceLabel(source, available);
  const demo = source !== "live" || !available;
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        height: 22, fontSize: 11, fontWeight: 600, borderRadius: "6px",
        bgcolor: demo ? GX.amberW : GX.greenW,
        color: demo ? "#9A6400" : "#15803D",
        border: `1px solid ${demo ? "#F6D08A" : "#AEE7C4"}`,
      }}
    />
  );
}

// ---- Status chip ------------------------------------------------------------
const TONE = {
  ok:   { bg: GX.greenW,  fg: "#15803D", bd: "#AEE7C4" },
  warn: { bg: GX.amberW,  fg: "#9A6400", bd: "#F6D08A" },
  err:  { bg: "#FDECEC",  fg: "#B42318", bd: "#F5C2C0" },
  info: { bg: GX.blueW,   fg: "#1D4ED8", bd: "#BBD4FB" },
  mut:  { bg: "#F3F4F6",  fg: GX.gray,   bd: GX.line2 },
};
export function StatusChip({ tone = "mut", label }) {
  const t = TONE[tone] || TONE.mut;
  return (
    <Chip size="small" label={label}
      sx={{ height: 22, fontSize: 11, fontWeight: 600, borderRadius: "6px",
        bgcolor: t.bg, color: t.fg, border: `1px solid ${t.bd}` }} />
  );
}

// ---- Section card -----------------------------------------------------------
export function SectionCard({ title, action, children, sx }) {
  return (
    <Box sx={{ ...gxCard, ...sx }}>
      {(title || action) && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          {title && <Typography sx={{ fontSize: 15, fontWeight: 700, color: GX.ink }}>{title}</Typography>}
          {action}
        </Stack>
      )}
      {children}
    </Box>
  );
}

// ---- KPI card ---------------------------------------------------------------
export function Kpi({ label, value, delta, dir, note }) {
  const up = dir === "up";
  const deltaColor = up ? GX.green : dir === "down" ? "#B42318" : GX.gray;
  return (
    <Box sx={{ ...gxCard, p: 2 }}>
      <Typography sx={{ fontSize: 12.5, color: GX.gray, fontWeight: 600 }}>{label}</Typography>
      <Typography sx={{ fontSize: 26, fontWeight: 800, color: GX.ink, lineHeight: 1.2, mt: 0.5 }}>{value}</Typography>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5, minHeight: 20 }}>
        {delta && (
          <Stack direction="row" spacing={0.25} alignItems="center" sx={{ color: deltaColor }}>
            {up ? <ArrowUpwardIcon sx={{ fontSize: 14 }} /> : dir === "down" ? <ArrowDownwardIcon sx={{ fontSize: 14 }} /> : null}
            <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{delta}</Typography>
          </Stack>
        )}
        {note && <Typography sx={{ fontSize: 11, color: GX.grayDim }}>{note}</Typography>}
      </Stack>
    </Box>
  );
}

// ---- Reporting header: title + date range + refresh/export ------------------
export function GrowthHeader({ title, subtitle, range, onRange, source, available, lastUpdated, onRefresh, onExport }) {
  return (
    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}
      alignItems={{ xs: "flex-start", md: "center" }} justifyContent="space-between" sx={{ mb: 2.5 }}>
      <Box>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Typography sx={{ fontSize: 20, fontWeight: 800, color: GX.ink }}>{title}</Typography>
          <DemoBadge source={source} available={available} />
        </Stack>
        {subtitle && <Typography sx={{ fontSize: 13, color: GX.gray, mt: 0.25 }}>{subtitle}</Typography>}
      </Box>
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        {range !== undefined && (
          <TextField select size="small" value={range} onChange={(e) => onRange?.(e.target.value)}
            sx={{ minWidth: 150, "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }}>
            {RANGE_OPTIONS.map((o) => <MenuItem key={o.k} value={o.k} sx={{ fontSize: 13 }}>{o.label}</MenuItem>)}
          </TextField>
        )}
        {lastUpdated && (
          <Typography sx={{ fontSize: 11.5, color: GX.grayDim, whiteSpace: "nowrap" }}>
            {source === "live" && available ? "Synced" : "Demo loaded"} {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Typography>
        )}
        <Tooltip title="Refresh"><span>
          <IconButton size="small" onClick={onRefresh} sx={{ border: `1px solid ${GX.line2}`, borderRadius: "10px" }}>
            <RefreshIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </span></Tooltip>
        <Button onClick={onExport} size="small" startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
          sx={{ textTransform: "none", borderRadius: "10px", border: `1px solid ${GX.line2}`, color: GX.ink, fontWeight: 600, fontSize: 13, px: 1.5 }}>
          Export
        </Button>
      </Stack>
    </Stack>
  );
}

// ---- Charts -----------------------------------------------------------------
export function TrendChart({ data = [], height = 220, color = GX.rust, label = "value" }) {
  const rows = useMemo(() => data.map((v, i) => ({ i: i + 1, v })), [data]);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id={`g-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GX.line} />
        <XAxis dataKey="i" tick={{ fontSize: 11, fill: GX.grayDim }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: GX.grayDim }} axisLine={false} tickLine={false} width={44} />
        <RTooltip contentStyle={{ borderRadius: 10, border: `1px solid ${GX.line2}`, fontSize: 12 }}
          formatter={(v) => [v, label]} />
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#g-${color})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Dated series with current vs previous period, legend, axis unit.
export function DatedTrend({ data = [], height = 240, color = GX.rust, unit = "", compare = true, name = "Current" }) {
  const fmt = (d) => { const t = new Date(d); return isNaN(t) ? String(d ?? "") : t.toLocaleDateString([], { month: "short", day: "numeric" }); };
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -6, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GX.line} />
        <XAxis dataKey="date" tickFormatter={fmt} tick={{ fontSize: 10.5, fill: GX.grayDim }} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis tick={{ fontSize: 11, fill: GX.grayDim }} axisLine={false} tickLine={false} width={52}
          label={unit ? { value: unit, angle: -90, position: "insideLeft", offset: 12, style: { fontSize: 10, fill: GX.grayDim } } : undefined} />
        <RTooltip labelFormatter={fmt} contentStyle={{ borderRadius: 10, border: `1px solid ${GX.line2}`, fontSize: 12 }} />
        <Legend wrapperStyle={{ fontSize: 11.5 }} />
        <Line type="monotone" dataKey="current" name={name} stroke={color} strokeWidth={2.2} dot={false} />
        {compare && <Line type="monotone" dataKey="previous" name="Previous period" stroke={GX.grayDim} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />}
      </LineChart>
    </ResponsiveContainer>
  );
}

// Metric selector buttons -> returns active key.
export function MetricSelector({ metrics, active, onChange }) {
  return (
    <ToggleButtonGroup exclusive size="small" value={active} onChange={(_, v) => v && onChange(v)}>
      {metrics.map((m) => (
        <ToggleButton key={m.key} value={m.key} sx={{ textTransform: "none", fontSize: 12.5, px: 1.5 }}>{m.label}</ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export function SelectFilter({ label, value, onChange, options, width = 150 }) {
  return (
    <TextField select size="small" label={label} value={value} onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: width, "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }}>
      {options.map((o) => <MenuItem key={o.value ?? o} value={o.value ?? o} sx={{ fontSize: 13 }}>{o.label ?? o}</MenuItem>)}
    </TextField>
  );
}

export function BarsChart({ data = [], height = 220, keyLabel = "l", keyValue = "v", colorByTone = false }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke={GX.line} />
        <XAxis dataKey={keyLabel} interval={0} tick={{ fontSize: 10.5, fill: GX.grayDim }} axisLine={false} tickLine={false} height={28} />
        <YAxis tick={{ fontSize: 11, fill: GX.grayDim }} axisLine={false} tickLine={false} width={44} />
        <RTooltip cursor={{ fill: GX.shell }} contentStyle={{ borderRadius: 10, border: `1px solid ${GX.line2}`, fontSize: 12 }} />
        <Bar dataKey={keyValue} radius={[6, 6, 0, 0]} fill={GX.rust} maxBarSize={44}>
          {colorByTone && data.map((d, i) => (
            <Cell key={i} fill={GX[d.c] || GX.rust} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ---- Funnel -----------------------------------------------------------------
export function Funnel({ stages = [] }) {
  const max = Number(stages[0]?.n) || 0;
  const fin = (v) => (Number.isFinite(v) ? v : null);
  return (
    <Stack spacing={1.25}>
      {stages.map((s, i) => {
        const n = Number(s.n) || 0;
        const w = max > 0 ? Math.max(6, (n / max) * 100) : 6; // never divide by 0
        const prev = Number(stages[i - 1]?.n) || 0;
        const drop = i > 0 && prev > 0 ? fin(((prev - n) / prev) * 100) : null; // guarded
        const pctLabel = s.pct == null || !Number.isFinite(Number(s.pct)) ? "—" : `${s.pct}%`;
        return (
          <Box key={s.stage}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: GX.ink }}>{s.stage}</Typography>
              <Typography sx={{ fontSize: 13, color: GX.gray }}>
                {n.toLocaleString()} · {pctLabel}
                {drop != null && <span style={{ color: "#B42318", marginLeft: 8 }}>−{drop.toFixed(0)}%</span>}
              </Typography>
            </Stack>
            <Box sx={{ height: 26, bgcolor: GX.shell, borderRadius: "8px", overflow: "hidden" }}>
              <Box sx={{ width: `${w}%`, height: "100%", bgcolor: GX.rust, opacity: 1 - i * 0.14, borderRadius: "8px" }} />
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
}

// ---- Integration card -------------------------------------------------------
export function IntegrationCard({ name, purpose, statusLabel, tone, sync, onTest }) {
  return (
    <Box sx={{ ...gxCard, p: 2.25 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 14.5, fontWeight: 700, color: GX.ink }}>{name}</Typography>
          <Typography sx={{ fontSize: 12.5, color: GX.gray, mt: 0.25 }}>{purpose}</Typography>
        </Box>
        <StatusChip tone={tone} label={statusLabel} />
      </Stack>
      <Divider sx={{ my: 1.5, borderColor: GX.line }} />
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography sx={{ fontSize: 11.5, color: GX.grayDim }}>{sync}</Typography>
        <Button size="small" onClick={onTest}
          sx={{ textTransform: "none", fontSize: 12.5, fontWeight: 600, color: GX.rust, borderRadius: "8px" }}>
          Test connection
        </Button>
      </Stack>
    </Box>
  );
}

// ---- States -----------------------------------------------------------------
export function LoadingSkeleton({ rows = 3 }) {
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1.5}>
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={92} sx={{ flex: 1, borderRadius: "16px" }} />)}
      </Stack>
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} variant="rounded" height={64} sx={{ borderRadius: "16px" }} />)}
    </Stack>
  );
}

export function EmptyState({ title = "No data", hint }) {
  return (
    <Box sx={{ ...gxCard, textAlign: "center", py: 5 }}>
      <Typography sx={{ fontSize: 15, fontWeight: 700, color: GX.ink }}>{title}</Typography>
      {hint && <Typography sx={{ fontSize: 13, color: GX.gray, mt: 0.5 }}>{hint}</Typography>}
    </Box>
  );
}

export function ErrorState({ message = "Something went wrong", onRetry }) {
  return (
    <Box sx={{ ...gxCard, textAlign: "center", py: 5 }}>
      <ErrorOutlineIcon sx={{ fontSize: 30, color: "#B42318" }} />
      <Typography sx={{ fontSize: 15, fontWeight: 700, color: GX.ink, mt: 1 }}>{message}</Typography>
      <Typography sx={{ fontSize: 12.5, color: GX.gray, mt: 0.5 }}>
        Live source failed. Demo data is not substituted for a failed live call.
      </Typography>
      {onRetry && <Button size="small" onClick={onRetry} sx={{ mt: 1.5, textTransform: "none", color: GX.rust }}>Retry</Button>}
    </Box>
  );
}

// Production mode, no healthy source: honest, distinct from a real zero.
export function UnavailableState({ what = "This report" }) {
  return (
    <Box sx={{ ...gxCard, textAlign: "center", py: 5 }}>
      <InfoOutlinedIcon sx={{ fontSize: 28, color: GX.gray }} />
      <Typography sx={{ fontSize: 15, fontWeight: 700, color: GX.ink, mt: 1 }}>Data unavailable</Typography>
      <Typography sx={{ fontSize: 12.5, color: GX.gray, mt: 0.5 }}>
        {what} has no connected live source yet. This is "unavailable" — not zero. Connect the provider to see real data.
      </Typography>
    </Box>
  );
}

export function ConfigPending({ what = "This integration" }) {
  return (
    <Box sx={{ ...gxCard, display: "flex", gap: 1.25, alignItems: "flex-start", bgcolor: GX.amberW, borderColor: "#F6D08A" }}>
      <InfoOutlinedIcon sx={{ fontSize: 18, color: "#9A6400", mt: 0.2 }} />
      <Box>
        <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#7A4F00" }}>Configuration pending</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#8A5A00", mt: 0.25 }}>
          {what} is not connected yet. Live data appears once backend authentication is configured. Values below are demo data.
        </Typography>
      </Box>
    </Box>
  );
}

// ---- Searchable / sortable / paginated table --------------------------------
export function SearchableTable({ columns, rows, searchKeys, initialSort, renderCell, dense = true }) {
  const [q, setQ] = useState("");
  const [orderBy, setOrderBy] = useState(initialSort?.key || columns[0]?.key);
  const [order, setOrder] = useState(initialSort?.dir || "asc");
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(10);

  const filtered = useMemo(() => {
    const keys = searchKeys || columns.map((c) => c.key);
    const needle = q.trim().toLowerCase();
    let r = rows;
    if (needle) r = rows.filter((row) => keys.some((k) => String(row[k] ?? "").toLowerCase().includes(needle)));
    const col = columns.find((c) => c.key === orderBy);
    const num = col?.numeric;
    r = [...r].sort((a, b) => {
      let av = a[orderBy], bv = b[orderBy];
      if (num) { av = parseFloat(String(av).replace(/[^0-9.-]/g, "")) || 0; bv = parseFloat(String(bv).replace(/[^0-9.-]/g, "")) || 0; }
      else { av = String(av ?? "").toLowerCase(); bv = String(bv ?? "").toLowerCase(); }
      if (av < bv) return order === "asc" ? -1 : 1;
      if (av > bv) return order === "asc" ? 1 : -1;
      return 0;
    });
    return r;
  }, [q, rows, columns, orderBy, order, searchKeys]);

  const paged = filtered.slice(page * rpp, page * rpp + rpp);
  const sortOn = (key) => {
    if (orderBy === key) setOrder(order === "asc" ? "desc" : "asc");
    else { setOrderBy(key); setOrder("asc"); }
  };

  return (
    <Box>
      <TextField size="small" placeholder="Search…" value={q}
        onChange={(e) => { setQ(e.target.value); setPage(0); }}
        sx={{ mb: 1.5, width: { xs: "100%", sm: 280 }, "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13 } }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: GX.grayDim }} /></InputAdornment> }} />
      <TableContainer sx={{ border: `1px solid ${GX.line}`, borderRadius: "12px" }}>
        <Table size={dense ? "small" : "medium"}>
          <TableHead>
            <TableRow sx={{ "& th": { bgcolor: GX.shell, borderColor: GX.line, fontWeight: 700, color: GX.gray, fontSize: 12 } }}>
              {columns.map((c) => (
                <TableCell key={c.key} align={c.align || (c.numeric ? "right" : "left")}>
                  {c.sortable === false ? c.label : (
                    <TableSortLabel active={orderBy === c.key} direction={orderBy === c.key ? order : "asc"} onClick={() => sortOn(c.key)}>
                      {c.label}
                    </TableSortLabel>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow><TableCell colSpan={columns.length} align="center" sx={{ py: 4, color: GX.gray, fontSize: 13 }}>No matching rows</TableCell></TableRow>
            ) : paged.map((row, ri) => (
              <TableRow key={ri} hover sx={{ "& td": { borderColor: GX.line, fontSize: 13, color: GX.ink } }}>
                {columns.map((c) => (
                  <TableCell key={c.key} align={c.align || (c.numeric ? "right" : "left")}>
                    {renderCell ? renderCell(c.key, row) : String(row[c.key] ?? "")}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination component="div" count={filtered.length} page={page}
        onPageChange={(_, p) => setPage(p)} rowsPerPage={rpp}
        onRowsPerPageChange={(e) => { setRpp(parseInt(e.target.value, 10)); setPage(0); }}
        rowsPerPageOptions={[5, 10, 25]}
        sx={{ "& *": { fontSize: 12.5 } }} />
    </Box>
  );
}

export { ToggleButton, ToggleButtonGroup };
