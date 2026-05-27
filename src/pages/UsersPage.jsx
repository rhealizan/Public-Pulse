import Box from "@mui/material/Box";
import React, { useEffect, useState } from "react";
import "../styles/userspage.css";
import Typography from "@mui/material/Typography";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import {
  Button,
  Dialog,
  IconButton,
  MenuItem,
  TablePagination,
  TextField,
  Menu,
  InputAdornment,
  Tabs,
  Tab,
} from "@mui/material";
import moment from "moment";
import {
  useArchiveUsersMutation,
  useGetUsersQuery,
  usePutUsersMutation,
  useResetPasswordMutation,
} from "../redux/api";
import EditIcon from "@mui/icons-material/Edit";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import LockResetIcon from "@mui/icons-material/LockReset";
import SearchIcon from "@mui/icons-material/Search";
import RestoreFromTrashIcon from "@mui/icons-material/RestoreFromTrash";
import AddUsers from "../dialog/AddUsers";
import { toast } from "sonner";
import NoDataFound from "./NoDataFound";
import ConfirmDialog from "../dialog/ConfirmDialog";
import TrailLoading from "../components/TrailLoading";

const Userspage = () => {
  const formatUserCode = (user) => {
    const prefix = String(user?.id_prefix ?? "").trim();
    const number = String(user?.id_number ?? "").trim();
    const combinedCode = [prefix, number].filter(Boolean).join(" - ");

    return combinedCode || user?.code || "-";
  };

  const formatUserCharging = (user) => {
    const chargingValue =
      user?.charging_name ?? user?.charging ?? user?.charging_id;

    if (typeof chargingValue === "string") {
      return chargingValue.trim() || "-";
    }

    if (chargingValue && typeof chargingValue === "object") {
      return chargingValue?.name || chargingValue?.code || "-";
    }

    return "-";
  };

  //Variables
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUsername, setSelectedUsername] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const openMenu = Boolean(anchorEl);

  const { data, error, isError, isLoading, isFetching } = useGetUsersQuery(
    {
      status: status,
      page: page,
      per_page: rowsPerPage,
      search: searchQuery,
    },
    { refetchOnMountOrArgChange: true },
  );

  const [archiveUser] = useArchiveUsersMutation();
  const [resetPassword] = useResetPasswordMutation();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  //Functions
  const onPageNumberChange = (_, value) => {
    setPage(value + 1);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value));
    setPage(1);
  };

  const handleAddDialog = () => {
    setUsers(null);
    setOpen(true);
  };

  const handleEditDialog = (userData) => {
    if (userData) {
      setUsers(userData);
    }
    setOpen(true);
  };

  const handleTabChange = (event, newValue) => {
    setStatus(newValue);
    setPage(1);
  };

  const handleMenuClick = (event, userId) => {
    setAnchorEl(event.currentTarget);
    setSelectedUserId(userId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUserId(null);
    setSelectedUsername(null);
  };

  const handleArchiveUser = (userId) => {
    setAnchorEl(null);
    setSelectedUserId(userId);
    setConfirmAction("archive");
    setConfirmDialogOpen(true);
  };

  const handleRestoreUser = (userId) => {
    setAnchorEl(null);
    setSelectedUserId(userId);
    setConfirmAction("restore");
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      if (confirmAction === "reset") {
        await resetPassword({ username: selectedUsername }).unwrap();
        setConfirmDialogOpen(false);
        setTimeout(() => {
          toast.success("Password reset successfully to default password!");
        }, 500);
      } else {
        await archiveUser(selectedUserId).unwrap();
        setConfirmDialogOpen(false);
        setTimeout(() => {
          toast.success(
            `User ${confirmAction === "archive" ? "archived" : "restored"} successfully!`,
          );
        }, 500);
      }
    } catch (error) {
      setConfirmDialogOpen(false);
      setTimeout(() => {
        toast.error(
          `Failed to ${confirmAction === "reset" ? "reset password" : confirmAction + " user"}`,
        );
      }, 500);
    }
  };

  const handleCloseConfirmDialog = () => {
    setConfirmDialogOpen(false);
    setSelectedUserId(null);
    setSelectedUsername(null);
    setConfirmAction(null);
  };

  const handleResetPassword = (username) => {
    setAnchorEl(null);
    setSelectedUsername(username);
    setConfirmAction("reset");
    setConfirmDialogOpen(true);
  };

  const usersRows = Array.isArray(data?.data?.data) ? data.data.data : [];
  const noDataMessage =
    error?.data?.errors?.[0]?.detail || error?.data?.message || "No User Found";
  const isNoDataState =
    !isLoading && !isFetching && (isError || usersRows.length === 0);
  const totalUsers = isNoDataState ? 0 : data?.data?.total || 0;

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(totalUsers / rowsPerPage));
    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [totalUsers, rowsPerPage, page]);

  return (
    <Box className="users-container">
      {/* Fixed Header Section */}
      <Box className="users-header">
        <Box>
          <Typography className="users-title">User</Typography>
        </Box>
        <Button
          className="add-user-button"
          onClick={handleAddDialog}
          variant="contained"
        >
          CREATE
        </Button>
      </Box>

      {/* Search Bar and Tabs */}
      <Box className="users-search-tabs-container">
        <Tabs value={status} onChange={handleTabChange} className="users-tabs">
          <Tab label={`ACTIVE `} value="active" />
          <Tab label={`INACTIVE `} value="inactive" />
        </Tabs>
        <TextField
          className="users-search"
          placeholder="Search users..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Scrollable Table Section */}
      <Box className="users-table-container">
        <Box className="users-table-wrapper">
          <TableContainer component={Paper} className="users-table-scroll">
            <Table className="users-table" aria-label="simple table">
              <TableHead className="table-head">
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell align="left">ID CODE</TableCell>
                  <TableCell align="left">FIRST NAME</TableCell>
                  <TableCell align="center">MIDDLE NAME</TableCell>
                  <TableCell align="left">LAST NAME</TableCell>
                  <TableCell align="left">SUFFIX</TableCell>
                  <TableCell align="left">USERNAME</TableCell>
                  <TableCell align="left">CHARGING</TableCell>
                  <TableCell align="right">DATE CREATED</TableCell>
                  <TableCell align="right">ACTIONS</TableCell>
                </TableRow>
              </TableHead>

              <TableBody className="users-table-body">
                {isLoading || isFetching ? (
                  <TableRow>
                    <TableCell colSpan={10} className="user-loading-cell">
                      <TrailLoading size={90} />
                    </TableCell>
                  </TableRow>
                ) : data?.data?.data?.length === 0 || isError ? (
                  <TableRow>
                    <TableCell colSpan={10} className="user-loading-cell">
                      <Box>
                        <NoDataFound />
                        <Typography className="no-data-validation-text">
                          {noDataMessage}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  data?.data?.data.map((user) => (
                    <TableRow key={user.id} className="users-table-row">
                      <TableCell component="th" scope="row">
                        {user.id}
                      </TableCell>
                      <TableCell align="left" className="users-cell-nowrap">
                        {formatUserCode(user)}
                      </TableCell>
                      <TableCell
                        align="left"
                        className="users-cell-truncate"
                        title={user?.firstname || "-"}
                      >
                        <Box className="users-two-line">
                          {user?.firstname || "-"}
                        </Box>
                      </TableCell>
                      <TableCell
                        align="center"
                        className="users-cell-truncate"
                        title={user?.middlename || "-"}
                      >
                        <Box className="users-two-line">
                          {user?.middlename || "-"}
                        </Box>
                      </TableCell>
                      <TableCell
                        align="left"
                        className="users-cell-truncate"
                        title={user?.lastname || "-"}
                      >
                        <Box className="users-two-line">
                          {user?.lastname || "-"}
                        </Box>
                      </TableCell>
                      <TableCell align="left" className="users-cell-nowrap">
                        {user?.suffix || "-"}
                      </TableCell>
                      <TableCell
                        align="left"
                        className="users-cell-truncate"
                        title={user?.username || "-"}
                      >
                        <Box className="users-two-line">
                          {user?.username || "-"}
                        </Box>
                      </TableCell>
                      <TableCell
                        align="left"
                        className="users-cell-truncate"
                        title={formatUserCharging(user)}
                      >
                        <Box className="users-two-line">
                          {formatUserCharging(user)}
                        </Box>
                      </TableCell>
                      <TableCell align="right" className="users-cell-nowrap">
                        {moment(user?.created_at).format("ll")}
                      </TableCell>
                      <TableCell align="right">
                        <Box className="actions-menu-container">
                          <IconButton
                            className="actions-menu-button"
                            onClick={(e) => handleMenuClick(e, user.id)}
                            aria-label="more options"
                          >
                            <MoreVertIcon />
                          </IconButton>
                          <Menu
                            className="actions-menu"
                            anchorEl={anchorEl}
                            open={openMenu && selectedUserId === user.id}
                            onClose={handleMenuClose}
                            anchorOrigin={{
                              vertical: "top",
                              horizontal: "left",
                            }}
                            transformOrigin={{
                              vertical: "top",
                              horizontal: "right",
                            }}
                          >
                            {status === "active" && (
                              <MenuItem
                                className="actions-menu-item"
                                onClick={() => {
                                  handleEditDialog(user);
                                  handleMenuClose();
                                }}
                              >
                                <EditIcon className="menu-item-icon" />
                                Edit
                              </MenuItem>
                            )}
                            {status === "active" && (
                              <MenuItem
                                className="actions-menu-item"
                                onClick={() =>
                                  handleResetPassword(user.username)
                                }
                              >
                                <LockResetIcon className="menu-item-icon" />
                                Reset Password
                              </MenuItem>
                            )}

                            {status === "active" ? (
                              <MenuItem
                                className="actions-menu-item"
                                onClick={() => handleArchiveUser(user.id)}
                              >
                                <ArchiveOutlinedIcon className="menu-item-icon" />
                                Archive
                              </MenuItem>
                            ) : (
                              <MenuItem
                                className="actions-menu-item"
                                onClick={() => handleRestoreUser(user.id)}
                              >
                                <RestoreFromTrashIcon className="menu-item-icon" />
                                Restore
                              </MenuItem>
                            )}
                          </Menu>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <Box className="users-pagination-container">
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={totalUsers}
              page={Math.max(0, page - 1)}
              rowsPerPage={rowsPerPage}
              onPageChange={onPageNumberChange}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Box>
        </Box>
      </Box>

      <Dialog open={open} className="users-dialog">
        <AddUsers setOpen={setOpen} getData={users} />
      </Dialog>

      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={handleCloseConfirmDialog}
        onConfirm={handleConfirmAction}
        title={
          confirmAction === "archive"
            ? "Archive User"
            : confirmAction === "restore"
              ? "Restore User"
              : "Reset Password"
        }
        message={
          confirmAction === "archive"
            ? "Are you sure you want to archive this user? This will move it to the archived list."
            : confirmAction === "restore"
              ? "Are you sure you want to restore this user? This will move it back to the active list."
              : "Are you sure you want to reset this user's password? The password will be reset to the default password."
        }
        confirmText={
          confirmAction === "archive"
            ? "Archive"
            : confirmAction === "restore"
              ? "Restore"
              : "Reset Password"
        }
        cancelText="Cancel"
      />
    </Box>
  );
};

export default Userspage;
