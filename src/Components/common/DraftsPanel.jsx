import PropTypes from "prop-types";
import { useState } from "react";
import {
  Box, Button, Card, CircularProgress, Typography, Chip,
} from "@mui/material";
import PlayArrowOutlinedIcon from "@mui/icons-material/PlayArrowOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import {
  useGetDraftsQuery,
  useDeleteDraftMutation,
} from "../../Redux/services/formDraftsApi";
import { formatDraftTime } from "./draftTime";
import ConfirmDialog from "./ConfirmDialog";

/**
 * Drafts list for a form type, rendered inside the Trips / Hosts "Drafts" tab.
 * Server-derived, owner-scoped. Shows loading / empty / error+retry states.
 *
 * Props:
 *  - formType: "host" | "trip"
 *  - entityNoun: "host" | "trip" (for labels)
 *  - onResume(draft): void  — open the form hydrated from this draft
 */
const DraftsPanel = ({ formType, entityNoun, onResume }) => {
  const { data, isLoading, isError, refetch, isFetching } = useGetDraftsQuery(formType);
  const [deleteDraft, { isLoading: deleting }] = useDeleteDraftMutation();
  const [toDelete, setToDelete] = useState(null);

  const drafts = data?.data || [];

  const doDelete = async () => {
    if (!toDelete) return;
    try { await deleteDraft(toDelete._id).unwrap(); } catch { /* surfaced via refetch */ }
    setToDelete(null);
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isError) {
    return (
      <Box sx={{ textAlign: "center", py: 6 }}>
        <Typography sx={{ color: "#991B1B", mb: 1.5 }}>Could not load drafts.</Typography>
        <Button variant="outlined" onClick={refetch} sx={{ textTransform: "none" }}>Retry</Button>
      </Box>
    );
  }

  if (!drafts.length) {
    return (
      <Box sx={{ textAlign: "center", py: 6, color: "#6B7280" }}>
        <DescriptionOutlinedIcon sx={{ fontSize: 40, opacity: 0.5 }} />
        <Typography sx={{ mt: 1, fontWeight: 600 }}>No saved drafts</Typography>
        <Typography sx={{ fontSize: "14px" }}>
          Use <b>Save as Draft</b> on the Add {entityNoun} form to keep an unfinished {entityNoun} here.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, py: 1 }}>
      {isFetching && <Box sx={{ height: 2 }}><CircularProgress sx={{ display: "none" }} /></Box>}
      {drafts.map((d) => {
        const title = (d.label || "").trim() || `Untitled ${entityNoun}`;
        const mediaCount = (d.media || []).length;
        return (
          <Card
            key={d._id}
            variant="outlined"
            sx={{
              display: "flex", alignItems: "center", gap: 2, p: 2, borderRadius: "10px",
              flexWrap: { xs: "wrap", sm: "nowrap" },
            }}
          >
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ fontWeight: 700, color: "#0F172A" }} noWrap>{title}</Typography>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap", mt: 0.5 }}>
                <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                  Last saved {formatDraftTime(d.updatedAt)}
                </Typography>
                {mediaCount > 0 && (
                  <Chip size="small" label={`${mediaCount} file${mediaCount > 1 ? "s" : ""}`} sx={{ height: 20, fontSize: "11px" }} />
                )}
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="contained"
                size="small"
                startIcon={<PlayArrowOutlinedIcon />}
                onClick={() => onResume(d)}
                sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px", boxShadow: "none" }}
              >
                Resume
              </Button>
              <Button
                variant="outlined"
                size="small"
                color="error"
                startIcon={<DeleteOutlineIcon />}
                onClick={() => setToDelete(d)}
                sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px" }}
              >
                Delete
              </Button>
            </Box>
          </Card>
        );
      })}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this draft?"
        body="This removes your saved progress and cannot be undone. Existing live records are not affected."
        confirmLabel="Delete draft"
        confirmColor="error"
        busy={deleting}
        onConfirm={doDelete}
        onCancel={() => setToDelete(null)}
      />
    </Box>
  );
};

DraftsPanel.propTypes = {
  formType: PropTypes.string.isRequired,
  entityNoun: PropTypes.string.isRequired,
  onResume: PropTypes.func.isRequired,
};

export default DraftsPanel;
