import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import {
  useGetSiteThemeSettingsQuery,
  useUpdateSiteThemeSettingsMutation,
} from "../../../Redux/services/siteThemeSettingsApi";

const BRAND = "#CD482A";

const DEFAULT_SITE_THEMES = [
  {
    id: "classic",
    label: "Terracotta Classic",
    description: "Warm cream canvas, deep cream footer, and brand terracotta orange.",
    swatches: ["#FFFDF9", "#FBF6EE", "#F2E9DB", "#CF4A2C"],
  },
  {
    id: "charcoal",
    label: "Charcoal & White",
    description: "Crisp white pages, stone-grey bands, warm charcoal ink, and orange accents.",
    swatches: ["#FFFFFF", "#F5F5F3", "#EFEEEB", "#CF4A2C"],
  },
  {
    id: "sage",
    label: "Sage Linen",
    description: "Soft botanical linen with calm sage-tinted bands and brand orange.",
    swatches: ["#F6F8F3", "#E8EFE3", "#E1EADB", "#CF4A2C"],
  },
  {
    id: "peach",
    label: "Peach Cream",
    description: "Light sun-washed peach neutrals with warm blush footer and orange CTAs.",
    swatches: ["#FFF7F2", "#FCEADF", "#F8E3D6", "#CF4A2C"],
  },
  {
    id: "coastal",
    label: "Coastal Mist",
    description: "Airy sea-mist whites, cool aqua-tinted bands, and crisp terracotta orange.",
    swatches: ["#F5F9F9", "#E3EFEF", "#DCEBEB", "#CF4A2C"],
  },
  {
    id: "desert",
    label: "Desert Sand",
    description: "Warm sandstone surfaces, parchment footer, decorative gold, and brand orange.",
    swatches: ["#FBF6EC", "#F4E9D4", "#F0E4CC", "#CF4A2C"],
  },
];

const SwatchRow = ({ swatches = [] }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}
  >
    {swatches.map((hex, i) => (
      <Box
        key={`${hex}-${i}`}
        component="span"
        sx={{
          width: 14,
          height: 14,
          borderRadius: "50%",
          backgroundColor: hex,
          border: "1px solid rgba(0, 0, 0, 0.16)",
          display: "inline-block",
        }}
      />
    ))}
  </Box>
);

const WebsiteTheme = () => {
  const { data, isLoading, isError, error, refetch } = useGetSiteThemeSettingsQuery();
  const [save, { isLoading: saving }] = useUpdateSiteThemeSettingsMutation();

  const [selected, setSelected] = useState("classic");
  const [msg, setMsg] = useState(null); // { type, text }

  useEffect(() => {
    if (data?.siteTheme) {
      setSelected(data.siteTheme);
    }
  }, [data]);

  if (isLoading) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !data) {
    const status = error?.status;
    const hint =
      status === 404
        ? "The website theme API isn't available on the server this admin is pointed at. Deploy the server branch first."
        : "Could not reach the website theme API.";
    return (
      <Alert
        severity="error"
        sx={{ my: 1 }}
        action={
          <Button color="inherit" size="small" onClick={refetch}>
            Retry
          </Button>
        }
      >
        {hint}
        {status ? ` (HTTP ${status})` : ""}
      </Alert>
    );
  }

  const themes =
    Array.isArray(data.themes) && data.themes.length > 0 ? data.themes : DEFAULT_SITE_THEMES;
  const current = data.siteTheme || "classic";
  const dirty = selected !== current;
  const selectedMeta = themes.find((t) => t.id === selected) || themes[0];
  const currentMeta = themes.find((t) => t.id === current) || themes[0];
  const auditLog = Array.isArray(data.auditLog) ? data.auditLog : [];

  const handleSave = async () => {
    setMsg(null);
    try {
      const res = await save({ siteTheme: selected }).unwrap();
      setMsg({
        type: "success",
        text: res?.revalidated
          ? `Website theme saved as "${selectedMeta?.label || selected}". Updated live immediately.`
          : `Website theme saved as "${selectedMeta?.label || selected}". Changes appear on the website within about a minute.`,
      });
    } catch (e) {
      setMsg({
        type: "error",
        text: e?.data?.error || "Could not update website theme. Please try again.",
      });
    }
  };

  return (
    <Box sx={{ py: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 0.5, flexWrap: "wrap", rowGap: 1 }}>
        <Typography sx={{ fontSize: 22, fontWeight: 700, color: "#111" }}>
          Website Theme
        </Typography>
        <Chip
          size="small"
          label={currentMeta?.label || current}
          variant="outlined"
          sx={{ borderColor: "#E5E7EB", color: "#111827", fontWeight: 600 }}
        />
      </Stack>
      <Typography sx={{ fontSize: 13.5, color: "#555", mb: 3 }}>
        Pick the site-wide colour palette for nomadictownies.com. Brand orange stays on buttons,
        prices, and key highlights in every theme, and festive overlays work with all themes.
      </Typography>

      {msg && (
        <Alert severity={msg.type} sx={{ mb: 2 }} onClose={() => setMsg(null)}>
          {msg.text}
        </Alert>
      )}

      <Box
        sx={{
          p: 2.5,
          borderRadius: 2,
          border: "1.5px solid #E5E7EB",
          background: "#FFFFFF",
          mb: 3,
        }}
      >
        <FormControl fullWidth size="medium">
          <InputLabel id="website-theme-select-label">Website theme</InputLabel>
          <Select
            labelId="website-theme-select-label"
            id="website-theme-select"
            value={selected}
            label="Website theme"
            MenuProps={{
              PaperProps: {
                sx: {
                  backgroundColor: "#FFFFFF",
                  backgroundImage: "none",
                  opacity: 1,
                  boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
                  mt: 0.5,
                },
              },
            }}
            onChange={(e) => {
              setSelected(e.target.value);
              setMsg(null);
            }}
            renderValue={(value) => {
              const t = themes.find((item) => item.id === value) || themes[0];
              return (
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <SwatchRow swatches={t?.swatches} />
                  <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
                    {t?.label || value}
                  </Typography>
                </Stack>
              );
            }}
          >
            {themes.map((t) => (
              <MenuItem key={t.id} value={t.id} sx={{ py: 1.25 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={2}
                  sx={{ width: "100%" }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <SwatchRow swatches={t.swatches} />
                    <Box>
                      <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: "#111827" }}>
                        {t.label}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "#6B7280" }}>
                        {t.description}
                      </Typography>
                    </Box>
                  </Stack>
                  {current === t.id && (
                    <Chip size="small" label="Active" color="success" variant="outlined" />
                  )}
                </Stack>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {selectedMeta && (
          <Box
            sx={{
              mt: 2,
              p: 1.5,
              borderRadius: 1.5,
              background: "#F9FAFB",
              border: "1px solid #F3F4F6",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            <SwatchRow swatches={selectedMeta.swatches} />
            <Typography sx={{ fontSize: 13, color: "#4B5563", flex: 1 }}>
              {selectedMeta.description}
            </Typography>
          </Box>
        )}
      </Box>

      <Stack direction="row" spacing={1.5} alignItems="center">
        <Button
          variant="contained"
          disabled={!dirty || saving}
          onClick={handleSave}
          sx={{
            backgroundColor: BRAND,
            textTransform: "none",
            fontWeight: 600,
            px: 3,
            "&:hover": { backgroundColor: "#B53B20" },
          }}
        >
          {saving ? "Saving…" : "Save Website Theme"}
        </Button>
        {dirty && (
          <Button
            variant="text"
            disabled={saving}
            onClick={() => setSelected(current)}
            sx={{ color: "#555", textTransform: "none" }}
          >
            Cancel
          </Button>
        )}
      </Stack>

      <Divider sx={{ my: 3 }} />

      <Typography sx={{ fontSize: 14, fontWeight: 600, color: "#111827", mb: 1 }}>
        Recent changes
      </Typography>
      {auditLog.length === 0 ? (
        <Typography sx={{ fontSize: 13, color: "#6B7280" }}>No changes recorded yet.</Typography>
      ) : (
        <Stack spacing={1}>
          {auditLog.slice(0, 8).map((entry, idx) => (
            <Box
              key={`${entry.at || idx}-${idx}`}
              sx={{
                p: 1.25,
                borderRadius: 1.5,
                background: "#F9FAFB",
                border: "1px solid #F3F4F6",
              }}
            >
              <Typography sx={{ fontSize: 13, color: "#111827" }}>{entry.detail}</Typography>
              <Typography sx={{ fontSize: 12, color: "#6B7280", mt: 0.25 }}>
                {entry.byEmail || "Admin"}
                {entry.at ? ` · ${new Date(entry.at).toLocaleString("en-IN")}` : ""}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default WebsiteTheme;
