import {
  Avatar,
  Box,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  ListItemIcon,
  Divider,
  Tooltip,
} from "@mui/material";
import Logout from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import "../styles/sidebar.css";
import { toast } from "sonner";

const ToolBar = ({ onToggleSidebar }) => {
  const today = new Date();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const open = Boolean(anchorEl);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleAvatarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogoutClick = () => {
    handleClose();
    setOpenLogoutDialog(true);
  };

  const handleLogoutConfirm = () => {
    setOpenLogoutDialog(false);
    navigate("/login");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    toast.success("You have been logged out successfully!", {
      duration: 3000,
    });
  };

  const handleLogoutCancel = () => {
    setOpenLogoutDialog(false);
  };

  const getInitials = (firstName) => {
    return firstName ? firstName.charAt(0).toUpperCase() : "U";
  };

  const getFullName = (firstName, lastName) => {
    return `${firstName || ""} ${lastName || ""}`.trim() || "User";
  };

  return (
    <Box className="main" sx={{}}>
      <Box
        sx={{
          className: "header",
          display: "flex",
          height: { xs: 35, sm: 40 },
          backgroundColor: "#8b4d42",
          alignItems: "center",
          padding: { xs: 0.5, sm: 0.75, md: 1 },
          position: "sticky",
          top: 0,
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton
            onClick={onToggleSidebar}
            sx={{
              color: "#ffffff",
              display: { xs: "none", md: "block" },
            }}
            size="small"
          >
            <MenuIcon />
          </IconButton>
          <Typography
            sx={{
              color: "#ffffff",
              padding: { xs: 0.5, sm: 1 },
              display: "flex",
              alignItems: "center",
              fontSize: { xs: "12px", sm: "14px", md: "16px" },
              fontWeight: 400,
            }}
          >
            {today.toDateString()}
          </Typography>
        </Box>
        <Box
          sx={{ display: "flex", alignItems: "center", textAlign: "center" }}
        >
          <Tooltip title="Account settings">
            <IconButton
              onClick={handleAvatarClick}
              size="small"
              sx={{ ml: 2 }}
              aria-controls={open ? "account-menu" : undefined}
              aria-haspopup="true"
              aria-expanded={open ? "true" : undefined}
            >
              <Avatar
                sx={{
                  bgcolor: "#ffffff",
                  color: "#8B2F23",
                  width: 28,
                  height: 28,
                }}
              >
                {user ? getInitials(user.firstname) : "U"}
              </Avatar>
            </IconButton>
          </Tooltip>
        </Box>
        <Menu
          anchorEl={anchorEl}
          id="account-menu"
          open={open}
          onClose={handleClose}
          onClick={handleClose}
          slotProps={{
            paper: {
              elevation: 0,
              sx: {
                overflow: "visible",
                filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
                mt: 1.5,
                minWidth: 200,
                "& .MuiAvatar-root": {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1,
                },
                "&::before": {
                  content: '""',
                  display: "block",
                  position: "absolute",
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: "background.paper",
                  transform: "translateY(-50%) rotate(45deg)",
                  zIndex: 0,
                },
              },
            },
          }}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {user ? getFullName(user.firstname, user.lastname) : "User"}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={handleLogoutClick}>
            <ListItemIcon>
              <Logout fontSize="small" />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </Box>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={openLogoutDialog}
        onClose={handleLogoutCancel}
        PaperProps={{
          sx: {
            borderRadius: "12px",
            padding: "16px",
            minWidth: "400px",
          },
        }}
      >
        <Box>
          <DialogTitle
            sx={{
              color: "#8b4d42",
              fontWeight: 600,
              pb: 1,
            }}
          >
            Confirm Logout
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ color: "text.secondary" }}>
              Are you sure that you want to sign out?
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
            <Button
              onClick={handleLogoutCancel}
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
              Cancel
            </Button>
            <Button
              onClick={handleLogoutConfirm}
              autoFocus
              variant="contained"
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
              Sign Out
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default ToolBar;
