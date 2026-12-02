// Growth & Marketing module shell. One shell, internal MUI tabs that map to the
// nine /growth* routes. Active tab is derived from the URL, so direct links,
// refresh and browser back/forward all work. Lives inside the existing admin
// drawer (Parent.jsx) — this is NOT a second app shell.
import React from "react";
import { Box, Tabs, Tab, Breadcrumbs, Typography, Link as MLink } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { GX } from "./theme.js";
import {
  OverviewPage, TrafficPage, SearchPage, IndexingPage, PerformancePage,
  ConversionsPage, CampaignsPage, SeoAuditPage, IntegrationsPage,
} from "./pages.jsx";
import GrowthBoundary from "./GrowthBoundary.jsx";

const TABS = [
  { path: "/growth", label: "Overview", Comp: OverviewPage },
  { path: "/growth/traffic", label: "Traffic", Comp: TrafficPage },
  { path: "/growth/search", label: "Search", Comp: SearchPage },
  { path: "/growth/indexing", label: "Indexing", Comp: IndexingPage },
  { path: "/growth/performance", label: "Performance", Comp: PerformancePage },
  { path: "/growth/conversions", label: "Conversions", Comp: ConversionsPage },
  { path: "/growth/campaigns", label: "Campaigns", Comp: CampaignsPage },
  { path: "/growth/seo-audit", label: "SEO Audit", Comp: SeoAuditPage },
  { path: "/growth/integrations", label: "Integrations", Comp: IntegrationsPage },
];

export default function Growth() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = TABS.find((t) => t.path === pathname) || TABS[0];
  const activeIndex = TABS.findIndex((t) => t.path === current.path);
  const Active = current.Comp;

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: GX.shell, minHeight: "100%" }}>
      <Breadcrumbs sx={{ mb: 1, "& *": { fontSize: 12.5 } }}>
        <MLink underline="hover" color={GX.gray} sx={{ cursor: "pointer" }} onClick={() => navigate("/")}>Admin</MLink>
        <Typography sx={{ fontSize: 12.5, color: GX.ink, fontWeight: 600 }}>Growth & Marketing</Typography>
        <Typography sx={{ fontSize: 12.5, color: GX.gray }}>{current.label}</Typography>
      </Breadcrumbs>

      <Tabs
        value={activeIndex}
        onChange={(_, v) => navigate(TABS[v].path)}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        sx={{
          mb: 2.5, minHeight: 40,
          "& .MuiTab-root": { textTransform: "none", fontSize: 13.5, fontWeight: 600, minHeight: 40, color: GX.gray, px: 1.75 },
          "& .Mui-selected": { color: `${GX.rust} !important` },
          "& .MuiTabs-indicator": { backgroundColor: GX.rust, height: 2.5, borderRadius: 2 },
        }}
      >
        {TABS.map((t) => <Tab key={t.path} label={t.label} />)}
      </Tabs>

      <GrowthBoundary resetKey={current.path}>
        <Active />
      </GrowthBoundary>
    </Box>
  );
}
