// Format a timestamp in the admin timezone (IST), consistently across the
// Drafts UI. Returns "" for falsy input.
export const formatDraftTime = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });
  } catch {
    return "";
  }
};
