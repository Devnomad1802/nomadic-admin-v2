# Growth & Marketing — Module Architecture

All module code lives under `src/growth/`. Nothing global is modified.

```
src/growth/
  theme.js      GX design tokens + gxCard (module-scoped; no global theme edits)
  demoData.js   Centralized, non-PII demo fixtures for all 9 sections
  provider.js   useGrowthData(section) -> {data, source, available, lastUpdated, loading, error}
                GROWTH_DEMO flag + LIVE_SOURCES map (null = config pending)
  ui.jsx        Shared primitives: DemoBadge, StatusChip, Kpi, SectionCard, GrowthHeader,
                TrendChart, BarsChart, Funnel, IntegrationCard, SearchableTable,
                LoadingSkeleton, EmptyState, ErrorState, ConfigPending
  pages.jsx     The 9 section pages
  Growth.jsx    Tab shell; active tab derived from useLocation
```

## Wiring (the only edits outside `src/growth/`)
- `src/App.jsx`: 9 `/growth*` routes, all rendering `<Growth/>`, inside the existing `PrivateRoutes` + `ResponsiveDrawer` tree.
- `src/Pages/Parent.jsx`: one nav entry `{ name: "Growth & Marketing", link1: "/growth" }`.

## Routing model
One shell (`Growth.jsx`) renders MUI Tabs. The active tab is computed from `pathname`, so direct URL access, refresh, and browser back/forward all work. The sidebar `NavLink to="/growth"` stays active across all sub-tabs (prefix match).

## Data flow (replaceable provider)
```
Page component ── useGrowthData(section) ──┐
                                           ├─ GROWTH_DEMO=true → demoData fixture (source:"demo")
                                           └─ later: LIVE_SOURCES[section]() → live service (source:"live")
```
Pages never import fixtures directly; they only read the provider's shape. Flipping a section to live is a one-line change in `provider.js` — no page edits. See `data-contracts.md`.
