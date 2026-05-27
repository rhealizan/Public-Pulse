import Box from "@mui/material/Box";
import { useState, useEffect } from "react";
import "../styles/roles.css";
import Typography from "@mui/material/Typography";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import Paper from "@mui/material/Paper";
import {
  Button,
  Dialog,
  TextField,
  IconButton,
  Chip,
  InputAdornment,
  Tabs,
  Tab,
  Menu,
  MenuItem,
  TablePagination,
} from "@mui/material";

import { useArchiveRolesMutation, useGetRoleQuery } from "../redux/api";
import { toast } from "sonner";
import EditIcon from "@mui/icons-material/Edit";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import SearchIcon from "@mui/icons-material/Search";
import RestoreFromTrashIcon from "@mui/icons-material/RestoreFromTrash";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddRoles from "../dialog/AddRoles";
import moment from "moment";
import NoDataFound from "./NoDataFound";
import ConfirmDialog from "../dialog/ConfirmDialog";
import TrailLoading from "../components/TrailLoading";

const Roles = () => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("active");
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const openMenu = Boolean(anchorEl);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [selectedRolePermissions, setSelectedRolePermissions] = useState(null);

  const { data, error, isError, isLoading, isFetching } = useGetRoleQuery(
    {
      page: page,
      status: status,
      per_page: rowsPerPage,
      search: searchQuery,
    },
    { refetchOnMountOrArgChange: true },
  );

  const [archiveRoles] = useArchiveRolesMutation();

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
    setRole(null);
    setOpen(true);
    setAnchorEl(null);
  };

  const handleEditDialog = (roleData) => {
    if (roleData) {
      setRole(roleData);
    }
    setOpen(true);
    handleMenuClose();
  };

  const handleTabChange = (_, newValue) => {
    setTabValue(newValue);
    setStatus(newValue === 0 ? "active" : "inactive");
    setPage(1);
  };

  const handleMenuClick = (event, roleId) => {
    setAnchorEl(event.currentTarget);
    setSelectedRoleId(roleId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRoleId(null);
  };

  const handleArchivedRole = (roleId) => {
    setAnchorEl(null);
    setSelectedRoleId(roleId);
    setConfirmAction("archive");
    setConfirmDialogOpen(true);
  };

  const handleRestoreRole = (roleId) => {
    setAnchorEl(null);
    setSelectedRoleId(roleId);
    setConfirmAction("restore");
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      await archiveRoles(selectedRoleId).unwrap();
      setConfirmDialogOpen(false);
      setTimeout(() => {
        toast.success(
          `Role ${confirmAction === "archive" ? "archived" : "restored"} successfully!`,
        );
      }, 500);
    } catch (error) {
      setConfirmDialogOpen(false);
      setTimeout(() => {
        toast.error(`Failed to ${confirmAction} role`);
      }, 500);
    }
  };

  const handleCloseConfirmDialog = () => {
    setConfirmDialogOpen(false);
    setSelectedRoleId(null);
    setConfirmAction(null);
  };

  const accessControlOptions = [
    {
      name: "Dashboard",
      value: "dashboard",
    },
    {
      name: "Survey Forms",
      value: "survey_forms",
    },
    {
      name: "Create Survey",
      value: "create_survey",
    },
    {
      name: "All Responses",
      value: "all_responses",
    },
    {
      name: "Masterlist Management",
      value: "masterlist_management",
    },
    {
      name: "User Management",
      value: "user_management",
    },
    {
      name: "Charging",
      value: "charging",
    },
    {
      name: "Roles",
      value: "roles",
    },
    {
      name: "Survey Management",
      value: "survey_management",
    },
    {
      name: "Report Management",
      value: "report_management",
    },
  ];

  const handleViewPermissions = (roleData) => {
    setSelectedRolePermissions(roleData);
    setPermissionDialogOpen(true);
  };

  const handleClosePermissionDialog = () => {
    setPermissionDialogOpen(false);
    setSelectedRolePermissions(null);
  };

  const roles = data?.data?.data || [];
  const noDataMessage =
    error?.data?.errors?.[0]?.detail || error?.data?.message || "No Role Found";
  const isNoDataState =
    !isLoading && !isFetching && (isError || roles.length === 0);
  const totalRoles = isNoDataState ? 0 : data?.data?.total || 0;

  return (
    <Box className="roles-container">
      {/* Header */}
      <Box className="roles-header">
        <Box>
          <Typography className="roles-title">Role</Typography>
        </Box>
        <Button
          className="add-role-button"
          onClick={() => handleAddDialog()}
          variant="contained"
        >
          CREATE
        </Button>
      </Box>

      {/* Search Bar and Tabs */}
      <Box className="roles-search-tabs-container">
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          className="roles-tabs"
        >
          <Tab label={`ACTIVE `} />
          <Tab label={`INACTIVE `} />
        </Tabs>
        <TextField
          className="roles-search"
          placeholder="Search roles..."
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

      {/* Table */}
      <Box className="roles-table-container">
        <Box className="roles-table-wrapper">
          <TableContainer component={Paper}>
            <Table className="roles-table" aria-label="roles table">
              <TableHead className="table-head">
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell align="left">NAME</TableCell>
                  <TableCell align="center">PERMISSIONS</TableCell>
                  <TableCell align="right">DATE CREATED</TableCell>
                  <TableCell align="right">ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading || isFetching ? (
                  <TableRow>
                    <TableCell colSpan={5} className="roles-loading-cell">
                      <TrailLoading size={90} />
                    </TableCell>
                  </TableRow>
                ) : roles.length === 0 || isError ? (
                  <TableRow>
                    <TableCell colSpan={5} className="roles-loading-cell">
                      <Box>
                        <NoDataFound />
                        <Typography className="no-data-validation-text">
                          {noDataMessage}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  roles.map((roleData) => (
                    <TableRow key={roleData.id} className="roles-table-row">
                      <TableCell component="th" scope="row">
                        {roleData.id}
                      </TableCell>
                      <TableCell align="left">{roleData.name}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          className="view-permissions-button"
                          onClick={() => handleViewPermissions(roleData)}
                          aria-label="view permissions"
                        >
                          <VisibilityOutlinedIcon />
                        </IconButton>
                      </TableCell>
                      <TableCell align="right">
                        {moment(roleData?.created_at).format("ll")}
                      </TableCell>
                      <TableCell align="right">
                        <Box className="actions-menu-container">
                          <IconButton
                            className="actions-menu-button"
                            onClick={(e) => handleMenuClick(e, roleData.id)}
                            aria-label="more options"
                          >
                            <MoreVertIcon />
                          </IconButton>
                          <Menu
                            className="actions-menu"
                            anchorEl={anchorEl}
                            open={openMenu && selectedRoleId === roleData.id}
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
                                onClick={() => handleEditDialog(roleData)}
                              >
                                <EditIcon className="menu-item-icon" />
                                Edit
                              </MenuItem>
                            )}

                            {status === "active" ? (
                              <MenuItem
                                className="actions-menu-item"
                                onClick={() => handleArchivedRole(roleData.id)}
                              >
                                <ArchiveOutlinedIcon className="menu-item-icon" />
                                Archive
                              </MenuItem>
                            ) : (
                              <MenuItem
                                className="actions-menu-item"
                                onClick={() => handleRestoreRole(roleData.id)}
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
          <Box className="roles-pagination-container">
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={totalRoles}
              page={data?.data?.current_page - 1 || 0}
              rowsPerPage={data?.data?.per_page || 10}
              onPageChange={onPageNumberChange}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Box>
        </Box>
      </Box>

      <Dialog open={open} className="roles-dialog" maxWidth="sm" fullWidth>
        <AddRoles
          setOpen={setOpen}
          getData={role}
          setGetData={setRole}
          accessControl={accessControlOptions}
        />
      </Dialog>

      {/* Permissions Dialog */}
      <Dialog
        open={permissionDialogOpen}
        onClose={handleClosePermissionDialog}
        className="permissions-dialog"
        maxWidth="sm"
        fullWidth
      >
        <Box className="permissions-dialog-content">
          <Box className="permissions-dialog-header">
            <SecurityOutlinedIcon />
            <Typography
              variant="h6"
              component="h2"
              className="permissions-dialog-title"
            >
              Role Permissions
            </Typography>
          </Box>

          {selectedRolePermissions && (
            <Box>
              <Typography variant="subtitle1" className="permissions-role-name">
                {selectedRolePermissions.name}
              </Typography>

              <Typography className="permissions-access-type">
                {selectedRolePermissions.is_read_only
                  ? "View Only"
                  : "Can Access Survey"}
              </Typography>

              <Box className="permissions-chips-container">
                {selectedRolePermissions.access_permission?.map(
                  (permission, index) => {
                    const permissionOption = accessControlOptions.find(
                      (opt) => opt.value === permission,
                    );
                    return (
                      <Chip
                        key={index}
                        label={permissionOption?.name || permission}
                        className="permission-dialog-chip"
                        variant="outlined"
                        size="medium"
                      />
                    );
                  },
                )}
              </Box>
            </Box>
          )}

          <Box className="permissions-dialog-actions">
            <Button
              onClick={handleClosePermissionDialog}
              variant="contained"
              className="permissions-close-button"
            >
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={handleCloseConfirmDialog}
        onConfirm={handleConfirmAction}
        title={confirmAction === "archive" ? "Archive Role" : "Restore Role"}
        message={
          confirmAction === "archive"
            ? "Are you sure you want to archive this role? This will move it to the archived list."
            : "Are you sure you want to restore this role? This will move it back to the active list."
        }
        confirmText={confirmAction === "archive" ? "Archive" : "Restore"}
        cancelText="Cancel"
      />
    </Box>
  );
};

export default Roles;
