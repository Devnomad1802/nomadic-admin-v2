import PropTypes from "prop-types";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloudDoneOutlinedIcon from "@mui/icons-material/CloudDoneOutlined";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { formatDraftTime } from "./draftTime";

/**
 * Save-as-Draft control + live status, dropped into a form's action row.
 * A distinct secondary operation — never the final Save/submit.
 *
 * Props:
 *  - status: "idle" | "saving" | "saved" | "error"
 *  - savedAt: Date | string | null
 *  - isDirty: boolean (unsaved changes since last durable save)
 *  - error: string
 *  - canDelete: boolean (a draft exists to delete)
 *  - onSaveDraft(): void
 *  - onDelete(): void
 */
const statusColor = { saving: "#92400E", saved: "#065F46", error: "#991B1B", idle: "#6B7280" };

const DraftActions = ({ status, savedAt, isDirty, error, canDelete, onSaveDraft, onDelete }) => {
  let label = "";
  let Icon = null;
  if (status === "saving") { label = "Saving draft…"; }
  else if (status === "error") { label = error || "Draft not saved"; Icon = ErrorOutlineIcon; }
  else if (status === "saved") { label = savedAt ? `Draft saved · ${formatDraftTime(savedAt)}` : "Draft saved"; Icon = CloudDoneOutlinedIcon; }
  if (status === "saved" && isDirty) { label = "Unsaved changes"; Icon = ErrorOutlineIcon; }

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
      <Button
        type="button"
        variant="outlined"
        onClick={onSaveDraft}
        disabled={status === "saving"}
        startIcon={status === "saving" ? <CircularProgress size={16} /> : <SaveOutlinedIcon />}
        sx={{
          textTransform: "none", fontWeight: 600, borderRadius: "8px",
          borderColor: "#CBD5E1", color: "#0F172A",
          "&:hover": { borderColor: "#94A3B8", background: "#F8FAFC" },
        }}
      >
        Save as Draft
      </Button>

      {canDelete && (
        <Button
          type="button"
          variant="text"
          onClick={onDelete}
          startIcon={<DeleteOutlineIcon />}
          sx={{ textTransform: "none", fontWeight: 600, color: "#B91C1C", "&:hover": { background: "#FEF2F2" } }}
        >
          Delete draft
        </Button>
      )}

      {label && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }} aria-live="polite">
          {Icon && <Icon sx={{ fontSize: 18, color: statusColor[status] }} />}
          <Typography sx={{ fontSize: "13px", fontWeight: 500, color: statusColor[status] }} noWrap>
            {label}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

DraftActions.propTypes = {
  status: PropTypes.string,
  savedAt: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  isDirty: PropTypes.bool,
  error: PropTypes.string,
  canDelete: PropTypes.bool,
  onSaveDraft: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
};

export default DraftActions;
