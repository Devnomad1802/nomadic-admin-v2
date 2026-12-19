import PropTypes from "prop-types";
import {
  Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography,
} from "@mui/material";

/**
 * Shown when the admin tries to leave a form with unsaved changes.
 * Three explicit choices — never a silent data loss.
 *   Save draft & leave · Keep editing · Discard unsaved changes
 *
 * "Discard" only discards the unsaved changes in the current session; it never
 * deletes an already-saved draft (that is a separate, confirmed action).
 */
const LeaveDraftDialog = ({ open, saving, onSaveLeave, onKeepEditing, onDiscard }) => (
  <Dialog open={open} onClose={onKeepEditing} maxWidth="xs" fullWidth>
    <DialogTitle sx={{ fontWeight: 700 }}>You have unsaved changes</DialogTitle>
    <DialogContent>
      <Typography sx={{ color: "#334155", fontSize: "14px" }}>
        Save your progress as a draft before leaving, or discard the changes made since your last save.
      </Typography>
    </DialogContent>
    <DialogActions sx={{ p: 2, pt: 0, flexWrap: "wrap", gap: 1 }}>
      <Button onClick={onDiscard} disabled={saving} color="error" sx={{ textTransform: "none" }}>
        Discard unsaved changes
      </Button>
      <Button onClick={onKeepEditing} disabled={saving} sx={{ textTransform: "none" }}>
        Keep editing
      </Button>
      <Button
        onClick={onSaveLeave}
        disabled={saving}
        variant="contained"
        startIcon={saving ? <CircularProgress size={16} /> : null}
        sx={{ textTransform: "none", fontWeight: 600, boxShadow: "none" }}
      >
        Save draft &amp; leave
      </Button>
    </DialogActions>
  </Dialog>
);

LeaveDraftDialog.propTypes = {
  open: PropTypes.bool,
  saving: PropTypes.bool,
  onSaveLeave: PropTypes.func.isRequired,
  onKeepEditing: PropTypes.func.isRequired,
  onDiscard: PropTypes.func.isRequired,
};

export default LeaveDraftDialog;
