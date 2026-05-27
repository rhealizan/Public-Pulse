import Box from "@mui/material/Box";
import React, { useState, useEffect } from "react";
import "../styles/sectionheader.css";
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
  IconButton,
  Menu,
  MenuItem,
  TablePagination,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import {
  useArchiveSectionHeaderMutation,
  useGetSectionHeaderQuery,
} from "../redux/api";
import moment from "moment";
import EditIcon from "@mui/icons-material/Edit";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import RestoreFromTrashIcon from "@mui/icons-material/RestoreFromTrash";
import AddSectionHeader from "../dialog/AddSectionHeader";
import { toast } from "sonner";
import NoDataFound from "./NoDataFound";
import ConfirmDialog from "../dialog/ConfirmDialog";
import TrailLoading from "../components/TrailLoading";

const extractApiErrorMessage = (error, fallbackMessage) => {
  const errorList = error?.data?.errors;

  if (Array.isArray(errorList) && errorList.length > 0) {
    return errorList[0]?.detail || errorList[0]?.title || fallbackMessage;
  }

  if (typeof errorList === "object" && errorList !== null) {
    const firstFieldErrors = Object.values(errorList)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
      return firstFieldErrors[0];
    }
  }

  return error?.data?.message || fallbackMessage;
};

const SectionHeader = () => {
  const [sectionHeader, setSectionHeader] = useState(null);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedSectionHeaderId, setSelectedSectionHeaderId] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const openMenu = Boolean(anchorEl);

  const { data, error, isError, isLoading, isFetching } =
    useGetSectionHeaderQuery(
      {
        page: page,
        status: status,
        per_page: rowsPerPage,
        search: searchQuery,
      },
      { refetchOnMountOrArgChange: true },
    );

  const [archiveSectionHeader] = useArchiveSectionHeaderMutation();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  //functions
  const onPageNumberChange = (_, value) => {
    setPage(value + 1);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value));
    setPage(1);
  };

  const handleAddDialog = () => {
    setSectionHeader(null);
    setOpen(true);
    setAnchorEl(null);
  };

  const handleEditDialog = (sectionHeaderData) => {
    if (sectionHeaderData) {
      setSectionHeader(sectionHeaderData);
    }
    setOpen(true);
  };

  const handleTabChange = (_, newValue) => {
    setTabValue(newValue);
    setStatus(newValue === 0 ? "active" : "inactive");
    setPage(1);
  };

  const handleMenuClick = (event, sectionHeaderId) => {
    setAnchorEl(event.currentTarget);
    setSelectedSectionHeaderId(sectionHeaderId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSectionHeaderId(null);
  };

  const handleArchiveSectionHeader = (sectionHeaderId) => {
    setAnchorEl(null);
    setSelectedSectionHeaderId(sectionHeaderId);
    setConfirmAction("archive");
    setConfirmDialogOpen(true);
  };

  const handleRestoreSectionHeader = (sectionHeaderId) => {
    setAnchorEl(null);
    setSelectedSectionHeaderId(sectionHeaderId);
    setConfirmAction("restore");
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      await archiveSectionHeader(selectedSectionHeaderId).unwrap();
      setConfirmDialogOpen(false);
      setTimeout(() => {
        toast.success(
          `Section Header ${confirmAction === "archive" ? "archived" : "restored"} successfully!`,
        );
      }, 500);
    } catch (error) {
      setConfirmDialogOpen(false);
      setTimeout(() => {
        toast.error(
          extractApiErrorMessage(
            error,
            `Failed to ${confirmAction} section header`,
          ),
        );
      }, 500);
    }
  };

  const handleCloseConfirmDialog = () => {
    setConfirmDialogOpen(false);
    setSelectedSectionHeaderId(null);
    setConfirmAction(null);
  };

  const sectionHeaders = data?.data?.data || [];
  const noDataMessage =
    error?.data?.errors?.[0]?.detail ||
    error?.data?.message ||
    "No Section Header Found";
  const isNoDataState =
    !isLoading && !isFetching && (isError || sectionHeaders.length === 0);
  const totalSectionHeaders = isNoDataState ? 0 : data?.data?.total || 0;

  return (
    <Box className="section-header-container">
      {/* Header */}
      <Box className="section-header-header">
        <Box>
          <Typography className="section-header-title">
            Section Header
          </Typography>
        </Box>
        <Button
          className="add-section-header-button"
          onClick={handleAddDialog}
          variant="contained"
        >
          CREATE
        </Button>
      </Box>

      {/* Search Bar and Tabs */}
      <Box className="section-header-search-tabs-container">
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          className="section-header-tabs"
        >
          <Tab label={`ACTIVE `} />
          <Tab label={`INACTIVE `} />
        </Tabs>
        <TextField
          className="section-header-search"
          placeholder="Search section headers..."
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
      <Box className="section-header-table-container">
        <Box className="section-header-table-wrapper">
          <TableContainer
            component={Paper}
            className="section-header-table-scroll"
          >
            <Table className="section-header-table" aria-label="simple table">
              <TableHead className="section-header-table-head">
                <TableRow>
                  <TableCell>ID </TableCell>
                  <TableCell align="left">SECTION HEADER</TableCell>
                  <TableCell align="right">DATE CREATED</TableCell>
                  <TableCell align="right">ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading || isFetching ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="section-header-loading-cell"
                    >
                      <TrailLoading size={90} />
                    </TableCell>
                  </TableRow>
                ) : sectionHeaders.length === 0 || isError ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="section-header-loading-cell"
                    >
                      <Box>
                        <NoDataFound />
                        <Typography className="no-data-validation-text">
                          {noDataMessage}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  sectionHeaders.map((sectionHeader, index) => (
                    <TableRow key={index} className="section-header-table-row">
                      <TableCell component="th" scope="row">
                        {sectionHeader.id}
                      </TableCell>
                      <TableCell align="left">
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          {sectionHeader.name}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        {moment(sectionHeader?.created_at).format("ll")}
                      </TableCell>

                      <TableCell align="right">
                        <Box className="section-header-actions-menu-container">
                          <IconButton
                            className="section-header-actions-menu-button"
                            onClick={(e) =>
                              handleMenuClick(e, sectionHeader.id)
                            }
                            aria-label="more options"
                          >
                            <MoreVertIcon />
                          </IconButton>
                          <Menu
                            className="section-header-actions-menu"
                            anchorEl={anchorEl}
                            open={
                              openMenu &&
                              selectedSectionHeaderId === sectionHeader.id
                            }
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
                                className="section-header-actions-menu-item"
                                onClick={() => {
                                  handleEditDialog(sectionHeader);
                                  handleMenuClose();
                                }}
                              >
                                <EditIcon className="section-header-menu-item-icon" />
                                Edit
                              </MenuItem>
                            )}

                            {status === "active" ? (
                              <MenuItem
                                className="section-header-actions-menu-item"
                                onClick={() =>
                                  handleArchiveSectionHeader(sectionHeader.id)
                                }
                              >
                                <ArchiveOutlinedIcon className="section-header-menu-item-icon" />
                                Archive
                              </MenuItem>
                            ) : (
                              <MenuItem
                                className="section-header-actions-menu-item"
                                onClick={() =>
                                  handleRestoreSectionHeader(sectionHeader.id)
                                }
                              >
                                <RestoreFromTrashIcon className="section-header-menu-item-icon" />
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
          <Box className="section-header-pagination-container">
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={totalSectionHeaders}
              page={data?.data?.current_page - 1 || 0}
              rowsPerPage={data?.data?.per_page || 10}
              onPageChange={onPageNumberChange}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Box>
        </Box>
      </Box>

      <Dialog open={open} className="section-header-dialog">
        <AddSectionHeader setOpen={setOpen} getData={sectionHeader} />
      </Dialog>

      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={handleCloseConfirmDialog}
        onConfirm={handleConfirmAction}
        title={
          confirmAction === "archive"
            ? "Archive Section Header"
            : "Restore Section Header"
        }
        message={
          confirmAction === "archive"
            ? "Are you sure you want to archive this section header? This will move it to the archived list."
            : "Are you sure you want to restore this section header? This will move it back to the active list."
        }
        confirmText={confirmAction === "archive" ? "Archive" : "Restore"}
        cancelText="Cancel"
      />
    </Box>
  );
};

export default SectionHeader;
