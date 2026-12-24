import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Radio,
  Stack,
  Typography,
} from "@mui/material";
import {
  useGetFestiveSettingsQuery,
  useUpdateFestiveSettingsMutation,
} from "../../../Redux/services/festiveSettingsApi";

const BRAND = "#CD482A";

const DEFAULT_THEMES = [
  {
    id: "off",
    label: "Off",
    description: "Standard Nomadic Townies design with no seasonal overlay.",
  },
  {
    id: "christmas_new_year",
    label: "Christmas & New Year",
    description: "Gentle drifting snowfall, subtle warm sparkles, and a slim holiday strip in the footer.",
  },
];

const FestiveTheme = () => {
  const { data, isLoading, isError, error, refetch } = useGetFestiveSettingsQuery();
  const [save, { isLoading: saving }] = useUpdateFestiveSettingsMutation();

  const [selected, setSelected] = useState("off");
  const [msg, setMsg] = useState(null); // { type, text }

  useEffect(() => {
    if (data?.activeTheme) {
      setSelected(data.activeTheme);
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
        ? "The festive theme API isn't available on the server this admin is pointed at. Deploy the server branch first."
        : "Could not reach the festive theme API.";
    return (
      <Alert
        severity="error"
        sx={{ m: 2 }}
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

  const themes = Array.isArray(data.themes) && data.themes.length > 0 ? data.themes : DEFAULT_THEMES;
  const current = data.activeTheme || "off";
  const dirty = selected !== current;
  const auditLog = Array.isArray(data.auditLog) ? data.auditLog : [];

  const handleSave = async () => {
    setMsg(null);
    try {
      await save({ activeTheme: selected }).unwrap();
      setMsg({
        type: "success",
        text:
          selected === "off"
            ? "Festive theme turned off."
            : "Festive theme updated. Changes appear on the website shortly.",
      });
    } catch (e) {
      setMsg({
        type: "error",
        text: e?.data?.error || "Could not update festive theme. Please try again.",
      });
    }
  };

  return (
    <Box sx={{ maxWidth: 760, py: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 0.5 }}>
        <Typography sx={{ fontSize: 22, fontWeight: 700, color: "#111" }}>
          Festive Theme
        </Typography>
        <Chip
          size="small"
          label={current === "off" ? "Off" : themes.find((t) => t.id === current)?.label || current}
          color={current === "off" ? "default" : "warning"}
          variant={current === "off" ? "outlined" : "filled"}
        />
      </Stack>
      <Typography sx={{ fontSize: 13.5, color: "#555", mb: 3 }}>
        Pick a seasonal overlay for the website or leave it Off. Themes are subtle, never block
        clicks or shift layout, and respect each visitor&apos;s reduce-motion setting.
      </Typography>

      {msg && (
        <Alert severity={msg.type} sx={{ mb: 2 }} onClose={() => setMsg(null)}>
          {msg.text}
        </Alert>
      )}

      <Stack spacing={1.5} sx={{ mb: 3 }}>
        {themes.map((t) => {
          const isSelected = selected === t.id;
          return (
            <Box
              key={t.id}
              onClick={() => setSelected(t.id)}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setSelected(t.id);
                }
              }}
              sx={{
                display: "flex",
                alignItems: "flex-start",
                gap: 1.5,
                p: 2,
                borderRadius: 2,
                border: `1.5px solid ${isSelected ? BRAND : "#E5E7EB"}`,
                background: isSelected ? "#FDF3EE" : "#FFFFFF",
                cursor: "pointer",
                transition: "border-color 0.15s ease, background 0.15s ease",
              }}
            >
              <Radio
                checked={isSelected}
                onChange={() => setSelected(t.id)}
                sx={{
                  p: 0.25,
                  mt: 0.2,
                  color: "#9CA3AF",
                  "&.Mui-checked": { color: BRAND },
                }}
              />
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
                    {t.label}
                  </Typography>
                  {current === t.id && (
                    <Chip size="small" label="Active" color="success" variant="outlined" />
                  )}
                </Stack>
                <Typography sx={{ fontSize: 13, color: "#555", mt: 0.5 }}>
                  {t.description}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Stack>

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
          {saving ? "Saving…" : "Save Theme"}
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

export default FestiveTheme;
