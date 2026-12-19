import PropTypes from "prop-types";
import {
  Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography,
} from "@mui/material";

/**
 * Generic confirm dialog (replaces window.confirm). Accessible, brand-styled.
 */
const ConfirmDialog = ({
  open, title, body, confirmLabel = "Confirm", cancelLabel = "Cancel",
  confirmColor = "primary", busy = false, onConfirm, onCancel,
}) => (
  <Dialog open={open} onClose={busy ? undefined : onCancel} maxWidth="xs" fullWidth>
    <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
    <DialogContent>
      <Typography sx={{ color: "#334155", fontSize: "14px" }}>{body}</Typography>
    </DialogContent>
    <DialogActions sx={{ p: 2, pt: 0 }}>
      <Button onClick={onCancel} disabled={busy} sx={{ textTransform: "none" }}>{cancelLabel}</Button>
      <Button
        onClick={onConfirm}
        disabled={busy}
        variant="contained"
        color={confirmColor}
        startIcon={busy ? <CircularProgress size={16} /> : null}
        sx={{ textTransform: "none", fontWeight: 600, boxShadow: "none" }}
      >
        {confirmLabel}
      </Button>
    </DialogActions>
  </Dialog>
);

ConfirmDialog.propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string.isRequired,
  body: PropTypes.node,
  confirmLabel: PropTypes.string,
  cancelLabel: PropTypes.string,
  confirmColor: PropTypes.string,
  busy: PropTypes.bool,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default ConfirmDialog;
