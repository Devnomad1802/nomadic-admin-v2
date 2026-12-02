// Growth & Marketing module — local design tokens (verified against the existing
// admin: Analytics accent #CD482A, ink #1F2937, Ubuntu, white 16px cards). These
// are module-scoped constants ONLY — the global MUI theme is never modified.
export const GX = {
  rust: "#CD482A",
  rustDeep: "#B23C20",
  rustWash: "#FBEDE8",
  ink: "#1F2937",
  gray: "#6B7280",
  grayDim: "#9AA1AC",
  line: "#F0F0F0",
  line2: "#E8E8E8",
  shell: "#FBFBFB",
  card: "#FFFFFF",
  green: "#22C55E",
  amber: "#F59E0B",
  blue: "#3B82F6",
  purple: "#8B5CF6",
  greenW: "#E9F9EF",
  amberW: "#FEF3E2",
  blueW: "#E8F1FE",
  purpleW: "#F0EAFD",
  radius: 16,
  shadow: "0 1px 3px rgba(0,0,0,0.04)",
};

// Card style shared by every Growth surface (matches Analytics.jsx conventions).
export const gxCard = {
  background: GX.card,
  border: `1px solid ${GX.line}`,
  borderRadius: `${GX.radius}px`,
  boxShadow: GX.shadow,
  p: 2.5,
};
