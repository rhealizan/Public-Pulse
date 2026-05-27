import Box from "@mui/material/Box";
import React, { useState, useEffect } from "react";
import "../styles/questionnaire.css";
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
  useArchiveQuestionnaireMutation,
  useGetQuestionnaireQuery,
} from "../redux/api";
import moment from "moment";
import EditIcon from "@mui/icons-material/Edit";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import RestoreFromTrashIcon from "@mui/icons-material/RestoreFromTrash";
import AddSectionHeader from "../dialog/AddSectionHeader";
import { toast } from "sonner";
import AddQuestionnaire from "../dialog/AddQuestionnaire";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ViewQuestions from "../dialog/ViewQuestions";
import NoDataFound from "./NoDataFound";
import ConfirmDialog from "../dialog/ConfirmDialog";
import TrailLoading from "../components/TrailLoading";

const Questionnaire = () => {
  const [questionnaire, setQuestionnaire] = useState(null);
  const [viewQuestionnaire, setViewQuestionnaire] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [open, setOpen] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [status, setStatus] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedQuestionnaireId, setSelectedQuestionnaireId] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const openMenu = Boolean(anchorEl);

  const { data, error, isError, isLoading, isFetching } =
    useGetQuestionnaireQuery(
      {
        page: page,
        status: status,
        per_page: rowsPerPage,
        search: searchQuery,
      },
      { refetchOnMountOrArgChange: true },
    );

  const [archiveQuestionnaire] = useArchiveQuestionnaireMutation();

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
    setQuestionnaire(null);
    setOpen(true);
    setAnchorEl(null);
  };

  const handleViewDialog = (questionnaireData) => {
    if (questionnaireData) {
      setViewQuestionnaire(questionnaireData.questions);
    }
    setOpenView(true);
  };

  const handleEditDialog = (questionnaireData) => {
    if (questionnaireData) {
      setQuestionnaire(questionnaireData);
    }
    setOpen(true);
  };

  const handleTabChange = (_, newValue) => {
    setTabValue(newValue);
    setStatus(newValue === 0 ? "active" : "inactive");
    setPage(1);
  };

  const handleMenuClick = (event, questionnaireId) => {
    setAnchorEl(event.currentTarget);
    setSelectedQuestionnaireId(questionnaireId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedQuestionnaireId(null);
  };

  const handleArchiveQuestionnaire = (questionnaireId) => {
    setAnchorEl(null);
    setSelectedQuestionnaireId(questionnaireId);
    setConfirmAction("archive");
    setConfirmDialogOpen(true);
  };

  const handleRestoreQuestionnaire = (questionnaireId) => {
    setAnchorEl(null);
    setSelectedQuestionnaireId(questionnaireId);
    setConfirmAction("restore");
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      await archiveQuestionnaire(selectedQuestionnaireId).unwrap();
      setConfirmDialogOpen(false);
      setTimeout(() => {
        toast.success(
          `Questionnaire ${confirmAction === "archive" ? "archived" : "restored"} successfully!`,
        );
      }, 500);
    } catch (error) {
      setConfirmDialogOpen(false);
      setTimeout(() => {
        toast.error(`Failed to ${confirmAction} questionnaire`);
      }, 500);
    }
  };

  const handleCloseConfirmDialog = () => {
    setConfirmDialogOpen(false);
    setSelectedQuestionnaireId(null);
    setConfirmAction(null);
  };

  // const handleSearchKeyDown = (event) => {
  //   if (event.key === "Enter") {
  //     setSearchQuery(searchInput);
  //     setPage(1);
  //   }
  // };

  const questionnaires = data?.data || [];
  const noDataMessage =
    error?.data?.errors?.[0]?.detail ||
    error?.data?.message ||
    "No Questionnaire Found";
  const isNoDataState =
    !isLoading && !isFetching && (isError || questionnaires.length === 0);
  const totalQuestionnaires = isNoDataState ? 0 : data?.data?.total || 0;

  return (
    <Box className="questionnaire-container">
      {/* Header */}
      <Box className="questionnaire-header">
        <Box>
          <Typography className="questionnaire-title">Questionnaire</Typography>
        </Box>
        <Button
          className="add-questionnaire-button"
          onClick={handleAddDialog}
          variant="contained"
        >
          Create
        </Button>
      </Box>

      {/* Search Bar and Tabs */}
      <Box className="questionnaire-search-tabs-container">
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          className="questionnaire-tabs"
        >
          <Tab label={`Active `} />
          <Tab label={`Archived `} />
        </Tabs>
        <TextField
          className="questionnaire-search"
          placeholder="Search questionnaires..."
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
      <Box className="questionnaire-table-container">
        <Box className="questionnaire-table-wrapper">
          <TableContainer component={Paper}>
            <Table className="questionnaire-table" aria-label="simple table">
              <TableHead className="questionnaire-table-head">
                <TableRow>
                  <TableCell>ID </TableCell>
                  <TableCell align="left">Section Header Name </TableCell>
                  <TableCell align="left">Questions </TableCell>

                  <TableCell align="right">Date Created</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading || isFetching ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="questionnaire-loading-cell"
                    >
                      <TrailLoading size={90} />
                    </TableCell>
                  </TableRow>
                ) : questionnaires.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="questionnaire-loading-cell"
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
                  questionnaires.map((questionnaire, index) => (
                    <TableRow key={index} className="questionnaire-table-row">
                      <TableCell component="th" scope="row">
                        {questionnaire.id}
                      </TableCell>
                      <TableCell align="left">
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          {questionnaire.section_header.name}
                        </Box>
                      </TableCell>
                      <TableCell align="left">
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <IconButton
                            onClick={() => handleViewDialog(questionnaire)}
                          >
                            <VisibilityIcon />
                          </IconButton>
                          {questionnaire.name}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        {moment(questionnaire?.created_at).format("ll")}
                      </TableCell>

                      <TableCell align="right">
                        <Box className="questionnaire-actions-menu-container">
                          <IconButton
                            className="questionnaire-actions-menu-button"
                            onClick={(e) =>
                              handleMenuClick(e, questionnaire.id)
                            }
                            aria-label="more options"
                          >
                            <MoreVertIcon />
                          </IconButton>
                          <Menu
                            className="questionnaire-actions-menu"
                            anchorEl={anchorEl}
                            open={
                              openMenu &&
                              selectedQuestionnaireId === questionnaire.id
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
                                className="questionnaire-actions-menu-item"
                                onClick={() => {
                                  handleEditDialog(questionnaire);
                                  handleMenuClose();
                                }}
                              >
                                <EditIcon className="questionnaire-menu-item-icon" />
                                Edit
                              </MenuItem>
                            )}

                            {status === "active" ? (
                              <MenuItem
                                className="questionnaire-actions-menu-item"
                                onClick={() =>
                                  handleArchiveQuestionnaire(questionnaire.id)
                                }
                              >
                                <ArchiveOutlinedIcon className="questionnaire-menu-item-icon" />
                                Archive
                              </MenuItem>
                            ) : (
                              <MenuItem
                                className="questionnaire-actions-menu-item"
                                onClick={() =>
                                  handleRestoreQuestionnaire(questionnaire.id)
                                }
                              >
                                <RestoreFromTrashIcon className="questionnaire-menu-item-icon" />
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
          <Box className="questionnaire-pagination-container">
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={totalQuestionnaires}
              page={data?.data?.current_page - 1 || 0}
              rowsPerPage={data?.data?.per_page || 10}
              onPageChange={onPageNumberChange}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Box>
        </Box>
      </Box>

      <Dialog open={open} className="questionnaire-dialog">
        <AddQuestionnaire setOpen={setOpen} getData={questionnaire} />
      </Dialog>

      <Dialog
        open={openView}
        onClose={() => setOpenView(false)}
        className="questionnaire-dialog"
      >
        <ViewQuestions setOpen={setOpenView} questions={viewQuestionnaire} />
      </Dialog>

      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={handleCloseConfirmDialog}
        onConfirm={handleConfirmAction}
        title={
          confirmAction === "archive"
            ? "Archive Questionnaire"
            : "Restore Questionnaire"
        }
        message={
          confirmAction === "archive"
            ? "Are you sure you want to archive this questionnaire? This will move it to the archived list."
            : "Are you sure you want to restore this questionnaire? This will move it back to the active list."
        }
        confirmText={confirmAction === "archive" ? "Archive" : "Restore"}
        cancelText="Cancel"
      />
    </Box>
  );
};

export default Questionnaire;
