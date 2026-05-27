import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { useNavigate } from "react-router";
import { usePutChangePasswordMutation } from "../redux/api";
import { toast } from "sonner";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useForm } from "react-hook-form";

const ChangePasswordDialog = ({ open, onClose }) => {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const [putChangePassword, { isLoading }] = usePutChangePasswordMutation();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    mode: "onBlur",
  });

  const currentPasswordValue = watch("current_password");
  const newPasswordValue = watch("new_password");

  // Handle cancel/back to login
  const handleCancel = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("is_read_only");
    localStorage.removeItem("mustChangePassword");
    reset();
    navigate("/login", { replace: true });
  };

  // Handle change password submission
  const onSubmit = async (data) => {
    try {
      const response = await putChangePassword({
        current_password: data.current_password,
        new_password: data.new_password,
        new_password_confirmation: data.new_password_confirmation,
      }).unwrap();

      toast.success("Password changed successfully!", {
        duration: 3000,
      });

      // Clear the flag and close dialog
      localStorage.removeItem("mustChangePassword");

      // Reset form
      reset();

      onClose();
    } catch (err) {
      // Handle errors - check for different error formats
      let errorMessage = "Failed to change password. Please try again.";

      if (err?.data?.errors && err.data.errors.length > 0) {
        // Handle array format: { errors: [{ detail: "...", title: "..." }] }
        const backendError = err.data.errors[0];
        errorMessage =
          backendError?.detail || backendError?.title || errorMessage;

        // Set error on current_password field if it's a password error
        if (errorMessage.toLowerCase().includes("current password")) {
          setError("current_password", {
            type: "manual",
            message: errorMessage,
          });
        } else if (errorMessage.toLowerCase().includes("new password")) {
          setError("new_password", {
            type: "manual",
            message: errorMessage,
          });
        } else {
          // Generic error
          setError("root", {
            type: "manual",
            message: errorMessage,
          });
        }
      } else if (err?.data?.message) {
        // Handle simple message format: { message: "..." }
        errorMessage = err.data.message;
        setError("root", {
          type: "manual",
          message: errorMessage,
        });
      }

      toast.error(errorMessage, { duration: 3000 });

      // If unauthorized or other critical error, redirect to login
      if (err?.status === 401 || err?.status === 403) {
        handleCancel();
      }
    }
  };

  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      disableEscapeKeyDown
      onClose={(event, reason) => {
        if (reason !== "backdropClick") {
          return;
        }
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          pb: 1,
          fontWeight: 600,
          color: "#8b4d42",
        }}
      >
        <LockIcon sx={{ color: "#8b4d42" }} />
        Change Your Password
      </DialogTitle>

      <DialogContent>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 3, fontSize: "0.875rem" }}
        >
          For security reasons, please change your password on first login.
        </Typography>

        <TextField
          fullWidth
          type={showCurrentPassword ? "text" : "password"}
          label="Current Password"
          placeholder="Enter current password"
          margin="normal"
          required
          error={!!errors.current_password}
          helperText={errors.current_password?.message}
          {...register("current_password", {
            required: "Current password is required",
          })}
          sx={{ mb: 1.5 }}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    edge="end"
                    size="small"
                  >
                    {showCurrentPassword ? (
                      <VisibilityOffIcon />
                    ) : (
                      <VisibilityIcon />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          fullWidth
          type={showNewPassword ? "text" : "password"}
          label="New Password"
          placeholder="Enter new password (min. 1 character)"
          margin="normal"
          required
          error={!!errors.new_password}
          helperText={errors.new_password?.message}
          {...register("new_password", {
            required: "New password is required",
            minLength: {
              value: 1,
              message: "New password must be at least 1 character ",
            },
            validate: (value) =>
              value !== currentPasswordValue ||
              "New password must be different from current password",
          })}
          sx={{ mb: 1.5 }}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    edge="end"
                    size="small"
                  >
                    {showNewPassword ? (
                      <VisibilityOffIcon />
                    ) : (
                      <VisibilityIcon />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <TextField
          fullWidth
          type={showConfirmPassword ? "text" : "password"}
          label="Confirm New Password"
          placeholder="Re-enter new password"
          margin="normal"
          required
          error={!!errors.new_password_confirmation}
          helperText={errors.new_password_confirmation?.message}
          {...register("new_password_confirmation", {
            required: "Please confirm your new password",
            validate: (value) =>
              value === newPasswordValue || "Passwords do not match",
          })}
          sx={{ mb: 2 }}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                    size="small"
                  >
                    {showConfirmPassword ? (
                      <VisibilityOffIcon />
                    ) : (
                      <VisibilityIcon />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        {errors.root && (
          <Typography
            color="error"
            variant="body2"
            sx={{ mb: 2, fontSize: "0.875rem" }}
          >
            {errors.root.message}
          </Typography>
        )}

        <Button
          fullWidth
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={isLoading}
          sx={{
            mb: 1,
            bgcolor: "#8b4d42",
            "&:hover": { bgcolor: "#7d4a3a" },
            textTransform: "none",
            py: 1.2,
          }}
        >
          {isLoading ? "Changing Password..." : "Change Password"}
        </Button>

        <Button
          fullWidth
          variant="outlined"
          onClick={handleCancel}
          disabled={isLoading}
          sx={{
            textTransform: "none",
            py: 1.2,
            color: "#666",
            borderColor: "#ccc",
            "&:hover": { borderColor: "#999", bgcolor: "#f5f5f5" },
          }}
        >
          Cancel
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default ChangePasswordDialog;
