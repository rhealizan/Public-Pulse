import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  cancelText = "Cancel",
  confirmText = "Confirm",
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: "12px",
          padding: "16px",
          minWidth: "400px",
        },
      }}
    >
      <DialogTitle
        sx={{
          color: "#8b4d42",
          fontWeight: 600,
          pb: 1,
        }}
      >
        {title}
      </DialogTitle>

      <DialogContent>
        <DialogContentText sx={{ color: "text.secondary" }}>
          {message}
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            px: 3,
            color: "#666",
            border: "1px solid #ddd",
            "&:hover": {
              bgcolor: "#f5f5f5",
              border: "1px solid #ccc",
            },
          }}
        >
          {cancelText}
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          autoFocus
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            px: 3,
            bgcolor: "#7d4a3a",
            "&:hover": {
              bgcolor: "#5d3a2a",
            },
          }}
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
