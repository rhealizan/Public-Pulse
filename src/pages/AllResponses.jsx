import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormHelperText,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import "../styles/allresponses.css";
import NoDataFound from "./NoDataFound";
import ViewResponseModal from "../dialog/ViewResponseModal";
import {
  useExportRecordsMutation,
  useGetChargingQuery,
  useGetSubmittedSurveysQuery,
} from "../redux/api";
import { toast } from "sonner";
import TrailLoading from "../components/TrailLoading";

import React, { useEffect, useMemo, useRef, useState } from "react";

const AllResponses = () => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [selectedResponse, setSelectedResponse] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [chargingFilter, setChargingFilter] = useState("");
  const [dateFilter, setDateFilter] = useState(null);
  const [appliedChargingFilter, setAppliedChargingFilter] = useState("");
  const [appliedDateFilter, setAppliedDateFilter] = useState("");
  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [openExportDialog, setOpenExportDialog] = useState(false);
  const [exportSurveyFilter, setExportSurveyFilter] = useState([]);
  const [exportChargingFilter, setExportChargingFilter] = useState([]);
  const [isAllSurveyTitlesSelected, setIsAllSurveyTitlesSelected] =
    useState(false);
  const [isAllChargingSelected, setIsAllChargingSelected] = useState(false);
  const [exportFilterError, setExportFilterError] = useState("");

  const [exportRecords, { isLoading: isExporting }] =
    useExportRecordsMutation();
  const hasMountedFilterRef = useRef(false);

  const { data, error, isLoading, isFetching } = useGetSubmittedSurveysQuery({
    page: 1,
    per_page: 1000,
  });

  const noDataMessage =
    error?.data?.errors?.[0]?.detail ||
    error?.data?.message ||
    "No Response Found";

  const { data: chargingData } = useGetChargingQuery({
    page: 1,
    per_page: 1000,
    status: "active",
  });

  const onPageNumberChange = (_, value) => {
    setPage(value + 1);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  };

  //Functions
  const handleViewResponse = (response) => {
    setSelectedResponse(response);
    setOpenViewModal(true);
  };

  const handleApplyFilters = () => {
    setAppliedChargingFilter(chargingFilter);
    setAppliedDateFilter(dateFilter ? dateFilter.format("YYYY-MM") : "");
    setPage(1);
  };

  const handleClearFilters = () => {
    setChargingFilter("");
    setDateFilter(null);
    setAppliedChargingFilter("");
    setAppliedDateFilter("");
    setPage(1);
  };

  const submittedSurveys = Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data?.data?.data)
      ? data.data.data
      : [];

  const chargingOptions = useMemo(() => {
    const chargingList = Array.isArray(chargingData?.data?.data)
      ? chargingData.data.data
      : Array.isArray(chargingData?.data)
        ? chargingData.data
        : [];

    const chargingLookup = new Map();
    chargingList.forEach((charging) => {
      if (!charging?.id) return;
      chargingLookup.set(String(charging.id), {
        id: String(charging.id),
        name: charging.name || "",
        code: charging.code || "",
      });
    });

    const map = new Map();

    const addCharging = (chargingLike) => {
      if (
        chargingLike === undefined ||
        chargingLike === null ||
        chargingLike === ""
      ) {
        return;
      }

      const id = String(
        chargingLike?.id ?? chargingLike?.charging_id ?? chargingLike,
      );

      if (!id || id === "undefined" || id === "null") return;

      const fallback = chargingLookup.get(id);

      map.set(id, {
        id,
        name:
          chargingLike?.name ||
          chargingLike?.charging?.name ||
          fallback?.name ||
          "",
        code:
          chargingLike?.code ||
          chargingLike?.charging?.code ||
          fallback?.code ||
          "",
      });
    };

    submittedSurveys.forEach((survey) => {
      const surveyChargings = Array.isArray(survey?.survey_form?.chargings)
        ? survey.survey_form.chargings
        : [];

      surveyChargings.forEach((charging) => addCharging(charging));
      addCharging(survey?.charging);
      addCharging(survey?.charging_id);
    });

    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [chargingData, submittedSurveys]);

  useEffect(() => {
    if (chargingFilter) {
      const selectedStillExists = chargingOptions.some(
        (charging) => String(charging.id) === String(chargingFilter),
      );

      if (!selectedStillExists) {
        setChargingFilter("");
      }
    }

    if (appliedChargingFilter) {
      const appliedStillExists = chargingOptions.some(
        (charging) => String(charging.id) === String(appliedChargingFilter),
      );

      if (!appliedStillExists) {
        setAppliedChargingFilter("");
      }
    }
  }, [chargingFilter, appliedChargingFilter, chargingOptions]);

  const surveyOptions = useMemo(() => {
    const map = new Map();

    submittedSurveys.forEach((survey) => {
      const surveyId = survey?.survey_form?.id;
      const surveyName = survey?.survey_form?.name;

      if (!surveyId || !surveyName || map.has(String(surveyId))) return;

      map.set(String(surveyId), {
        id: String(surveyId),
        name: surveyName,
      });
    });

    return Array.from(map.values());
  }, [submittedSurveys]);

  const exportChargingOptions = useMemo(() => {
    // If no survey selected or all surveys selected, show all chargings
    if (isAllSurveyTitlesSelected || exportSurveyFilter.length === 0) {
      return chargingOptions;
    }

    const selectedSurveyIds = new Set(
      exportSurveyFilter.map((id) => String(id)),
    );
    const map = new Map();

    const addCharging = (chargingLike) => {
      if (!chargingLike) return;

      const id = String(
        chargingLike?.id ?? chargingLike?.charging_id ?? chargingLike,
      );

      if (!id || id === "undefined" || id === "null") return;

      const fallback = chargingOptions.find((item) => String(item.id) === id);
      const name =
        chargingLike?.name ||
        chargingLike?.charging?.name ||
        fallback?.name ||
        "";
      const code =
        chargingLike?.code ||
        chargingLike?.charging?.code ||
        fallback?.code ||
        "";

      map.set(id, {
        id,
        name,
        code,
      });
    };

    submittedSurveys.forEach((survey) => {
      if (!selectedSurveyIds.has(String(survey?.survey_form?.id))) return;

      const surveyChargings = Array.isArray(survey?.survey_form?.chargings)
        ? survey.survey_form.chargings
        : [];

      surveyChargings.forEach((charging) => addCharging(charging));
      addCharging(survey?.charging);
      addCharging(survey?.charging_id);
    });

    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [
    chargingOptions,
    exportSurveyFilter,
    submittedSurveys,
    isAllSurveyTitlesSelected,
  ]);

  useEffect(() => {
    if (
      !Array.isArray(exportChargingFilter) ||
      exportChargingFilter.length === 0
    ) {
      return;
    }

    const availableIds = new Set(
      exportChargingOptions.map((charging) => String(charging.id)),
    );

    const nextSelected = exportChargingFilter.filter((id) =>
      availableIds.has(String(id)),
    );

    if (nextSelected.length !== exportChargingFilter.length) {
      setExportChargingFilter(nextSelected);
    }
  }, [exportChargingFilter, exportChargingOptions]);

  const getChargingTokens = (survey) => {
    const tokens = new Set();

    const addToken = (value, shouldNormalize = false) => {
      if (value === undefined || value === null || value === "") return;

      const parsed = String(value).trim();
      if (!parsed) return;

      tokens.add(shouldNormalize ? parsed.toLowerCase() : parsed);
    };

    const addFromNode = (node) => {
      if (node === undefined || node === null) return;

      if (Array.isArray(node)) {
        node.forEach((entry) => addFromNode(entry));
        return;
      }

      if (typeof node === "object") {
        addToken(node.id);
        addToken(node.charging_id);
        addToken(node.chargingId);
        addToken(node.code, true);
        addToken(node.name, true);

        if (node.charging) addFromNode(node.charging);
        return;
      }

      addToken(node);
    };

    addFromNode(survey?.charging_id);
    addFromNode(survey?.charging);
    addFromNode(survey?.user);
    addFromNode(survey?.respondent);
    addFromNode(survey?.survey_form?.chargings);
    addFromNode(survey?.survey_form?.charging_ids);

    return tokens;
  };

  const toDateOnlyValue = (dateString) => {
    if (!dateString) return "";

    // Handles common API format: YYYY-MM-DD HH:mm:ss
    if (typeof dateString === "string" && dateString.length >= 10) {
      const maybeDate = dateString.slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(maybeDate)) {
        return maybeDate;
      }
    }

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const filteredSurveys = useMemo(() => {
    const loweredSearch = searchValue.trim().toLowerCase();

    return submittedSurveys.filter((survey) => {
      const surveyTitle = (survey?.survey_form?.name || "").toLowerCase();
      const respondent = String(survey?.user_id || "").toLowerCase();

      const hasSearchMatch =
        !loweredSearch ||
        surveyTitle.includes(loweredSearch) ||
        respondent.includes(loweredSearch);

      if (!hasSearchMatch) return false;

      const selectedCharging = chargingOptions.find(
        (charging) => String(charging.id) === String(appliedChargingFilter),
      );
      const selectedChargingName = (selectedCharging?.name || "").toLowerCase();
      const selectedChargingCode = (selectedCharging?.code || "").toLowerCase();
      const chargingTokens = getChargingTokens(survey);

      const hasChargingMatch =
        !appliedChargingFilter ||
        chargingTokens.has(String(appliedChargingFilter)) ||
        (selectedChargingName && chargingTokens.has(selectedChargingName)) ||
        (selectedChargingCode && chargingTokens.has(selectedChargingCode));

      if (!hasChargingMatch) return false;

      const submittedDate = toDateOnlyValue(survey?.date_taken);
      const hasDateMatch =
        !appliedDateFilter || submittedDate.startsWith(appliedDateFilter);

      return hasDateMatch;
    });
  }, [
    searchValue,
    submittedSurveys,
    appliedChargingFilter,
    appliedDateFilter,
    chargingOptions,
  ]);

  useEffect(() => {
    setPage(1);
  }, [searchValue]);

  useEffect(() => {
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true;
      return;
    }

    setIsFilterLoading(true);
    const timer = setTimeout(() => {
      setIsFilterLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue, appliedChargingFilter, appliedDateFilter]);

  const startIndex = (page - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedSurveys = filteredSurveys.slice(startIndex, endIndex);

  // Format date function
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getExportDateFilename = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    return `public-pulse-records-${year}-${month}-${day}_${hours}-${minutes}-${seconds}.xlsx`;
  };

  const getExportErrorMessage = async (error) => {
    let payload = error?.data ?? error;

    if (payload instanceof Blob) {
      try {
        const text = await payload.text();
        payload = text ? JSON.parse(text) : {};
      } catch {
        payload = {};
      }
    }

    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch {
        payload = { message: payload };
      }
    }

    const chargingError = payload?.errors?.charging_id;
    if (Array.isArray(chargingError) && chargingError.length > 0) {
      return chargingError[0];
    }

    if (typeof chargingError === "string" && chargingError.trim()) {
      return chargingError;
    }

    if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
      return (
        payload.errors[0]?.detail ||
        payload.errors[0]?.title ||
        "Unable to export records. Please try again."
      );
    }

    if (typeof payload?.errors === "object" && payload.errors !== null) {
      const firstFieldErrors = Object.values(payload.errors)[0];
      if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
        return firstFieldErrors[0];
      }
    }

    return (
      payload?.message ||
      error?.error ||
      "Unable to export records. Please try again."
    );
  };

  const handleOpenExportDialog = () => {
    setExportChargingFilter(
      appliedChargingFilter ? [appliedChargingFilter] : [],
    );
    setExportSurveyFilter([]);
    setIsAllSurveyTitlesSelected(false);
    setIsAllChargingSelected(false);
    setOpenExportDialog(true);
  };

  const handleCloseExportDialog = () => {
    if (isExporting) return;
    setOpenExportDialog(false);
  };

  const isExportFilterComplete =
    exportSurveyFilter.length > 0 ||
    isAllSurveyTitlesSelected ||
    exportChargingFilter.length > 0 ||
    isAllChargingSelected;

  const handleExport = async () => {
    if (!isExportFilterComplete) {
      setExportFilterError(
        "At least one filter (survey or charging) is required for export.",
      );
      return;
    }
    setExportFilterError("");
    const params = {};

    if (isAllSurveyTitlesSelected) {
      params.survey_form_id = "all";
    } else if (exportSurveyFilter.length > 0) {
      params.survey_form_id =
        exportSurveyFilter.length === 1
          ? exportSurveyFilter[0]
          : exportSurveyFilter.join(",");
      params.survey_form_ids = exportSurveyFilter;
    }

    if (isAllChargingSelected) {
      params.charging_id = "all";
    } else if (exportChargingFilter.length > 0) {
      params.charging_id = exportChargingFilter.join(",");
      params.charging_ids = exportChargingFilter;
    }

    try {
      const result = await exportRecords(params);

      if (result.error) {
        throw result.error;
      }

      const blob = result?.data;
      if (!(blob instanceof Blob)) {
        throw new Error("Invalid export file received.");
      }

      const filename = getExportDateFilename();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      setExportFilterError("");
      toast.success("Export completed successfully.");
      setOpenExportDialog(false);
    } catch (error) {
      const message = await getExportErrorMessage(error);
      setExportFilterError(message);
      toast.error(message);
    }
  };

  return (
    <Box className="main">
      <Box>
        <Box className="all-responses-body">
          <Box className="all-responses-header">
            <Box>
              <Typography className="all-responses-title">
                All Responses
              </Typography>
            </Box>
            <Button
              className="export-btn"
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={handleOpenExportDialog}
            >
              EXPORT
            </Button>
          </Box>

          <Card className="filter-card">
            <CardContent>
              <Box className="filter-controls">
                <FormControl size="small" className="filter-select-survey">
                  <InputLabel>Charging</InputLabel>
                  <Select
                    label="Charging"
                    value={chargingFilter}
                    onChange={(event) => {
                      const value = event.target.value;
                      setChargingFilter(value);
                      setAppliedChargingFilter(value);
                      setPage(1);
                    }}
                  >
                    <MenuItem value="">All Charging</MenuItem>
                    {chargingOptions.map((charging) => (
                      <MenuItem key={charging.id} value={String(charging.id)}>
                        {charging.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    views={["year", "month"]}
                    label="Date"
                    value={dateFilter}
                    onChange={(newValue) => setDateFilter(newValue)}
                    format="MM/YYYY"
                    slotProps={{
                      textField: {
                        size: "small",
                        className: "filter-date-field",
                      },
                    }}
                  />
                </LocalizationProvider>

                <Button
                  variant="outlined"
                  startIcon={<FilterListIcon />}
                  className="apply-filter-btn"
                  onClick={handleApplyFilters}
                >
                  Apply
                </Button>

                <Button
                  variant="text"
                  className="clear-filter-btn"
                  onClick={handleClearFilters}
                >
                  Clear
                </Button>

                <Box className="all-responses-filter-divider" />

                <TextField
                  placeholder="Search by respondent or survey title..."
                  variant="outlined"
                  size="small"
                  className="search-field"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon className="search-icon" />,
                  }}
                />
              </Box>
            </CardContent>
          </Card>

          {/* Responses Table */}
          <Box className="responses-table-container">
            <Box className="responses-table-wrapper">
              <TableContainer component={Paper}>
                <Table className="responses-table" aria-label="responses table">
                  <TableHead className="table-head">
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell align="left">SURVEY TITLE</TableCell>
                      <TableCell align="center">RESPONDENT</TableCell>
                      <TableCell align="right">DATE SUBMITTED</TableCell>
                      {/* <TableCell align="right">Status</TableCell> */}
                      <TableCell align="right">ACTIONS</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {isLoading || isFetching || isFilterLoading ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="responses-loading-cell"
                        >
                          <TrailLoading size={90} />
                        </TableCell>
                      </TableRow>
                    ) : filteredSurveys.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="responses-loading-cell"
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
                      paginatedSurveys.map((survey, index) => (
                        <TableRow key={index} className="responses-table-row">
                          <TableCell>{survey.survey_form.id}</TableCell>
                          <TableCell align="left">
                            {survey.survey_form.name}
                          </TableCell>
                          <TableCell align="center">{survey.user_id}</TableCell>
                          <TableCell align="right">
                            {formatDate(survey.date_taken)}
                          </TableCell>
                          {/* <TableCell align="right">
                            <Chip
                              label="Completed"
                              color="success"
                              size="small"
                            />
                          </TableCell> */}
                          <TableCell align="right">
                            <IconButton
                              onClick={() => handleViewResponse(survey)}
                              color="primary"
                              className="view-response-btn"
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              <Box className="responses-pagination-container">
                <TablePagination
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  component="div"
                  count={filteredSurveys.length || 0}
                  page={page - 1}
                  rowsPerPage={rowsPerPage}
                  onPageChange={onPageNumberChange}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* View Response Modal */}
      <ViewResponseModal
        open={openViewModal}
        setOpen={setOpenViewModal}
        responseData={selectedResponse}
      />

      <Dialog
        open={openExportDialog}
        onClose={handleCloseExportDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Export Responses</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
            <Box>
              <FormControl
                size="small"
                fullWidth
                disabled={isAllSurveyTitlesSelected}
              >
                <InputLabel shrink>Survey Title</InputLabel>
                <Select
                  label="Survey Title"
                  displayEmpty
                  multiple
                  value={exportSurveyFilter}
                  onChange={(event) => {
                    const value = event.target.value;
                    setExportSurveyFilter(
                      Array.isArray(value) ? value : String(value).split(","),
                    );
                    setExportFilterError("");
                  }}
                  renderValue={(value) => {
                    const selectedIds = Array.isArray(value) ? value : [];
                    if (selectedIds.length === 0) return "";

                    return selectedIds
                      .map(
                        (id) =>
                          surveyOptions.find((s) => String(s.id) === String(id))
                            ?.name,
                      )
                      .filter(Boolean)
                      .join(", ");
                  }}
                >
                  {surveyOptions.map((survey) => (
                    <MenuItem key={survey.id} value={String(survey.id)}>
                      <Checkbox
                        checked={exportSurveyFilter.includes(String(survey.id))}
                      />
                      {survey.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControlLabel
                sx={{ mt: 0.5 }}
                control={
                  <Checkbox
                    checked={isAllSurveyTitlesSelected}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      setIsAllSurveyTitlesSelected(checked);

                      if (checked) {
                        setExportSurveyFilter([]);
                      }

                      setExportFilterError("");
                    }}
                  />
                }
                label="All Survey Titles"
              />
            </Box>

            <Box>
              <FormControl
                size="small"
                fullWidth
                disabled={isAllChargingSelected}
              >
                <InputLabel shrink>Charging</InputLabel>
                <Select
                  label="Charging"
                  displayEmpty
                  multiple
                  value={exportChargingFilter}
                  onChange={(event) => {
                    const value = event.target.value;
                    setExportChargingFilter(
                      Array.isArray(value) ? value : String(value).split(","),
                    );
                    setExportFilterError("");
                  }}
                  renderValue={(value) => {
                    const selectedIds = Array.isArray(value) ? value : [];
                    if (selectedIds.length === 0) return "";

                    return selectedIds
                      .map(
                        (id) =>
                          exportChargingOptions.find(
                            (c) => String(c.id) === String(id),
                          )?.name,
                      )
                      .filter(Boolean)
                      .join(", ");
                  }}
                >
                  {exportChargingOptions.map((charging) => (
                    <MenuItem key={charging.id} value={String(charging.id)}>
                      <Checkbox
                        checked={exportChargingFilter.includes(
                          String(charging.id),
                        )}
                      />
                      {charging.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControlLabel
                sx={{ mt: 0.5 }}
                control={
                  <Checkbox
                    checked={isAllChargingSelected}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      setIsAllChargingSelected(checked);

                      if (checked) {
                        setExportChargingFilter([]);
                      }

                      setExportFilterError("");
                    }}
                  />
                }
                label="All Charging"
              />
            </Box>

            {exportFilterError && (
              <FormHelperText error sx={{ mx: 0, fontSize: "0.85rem" }}>
                {exportFilterError}
              </FormHelperText>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            variant="text"
            onClick={() => {
              setExportSurveyFilter([]);
              setExportChargingFilter([]);
              setIsAllSurveyTitlesSelected(false);
              setIsAllChargingSelected(false);
              setExportFilterError("");
            }}
            disabled={isExporting}
          >
            Clear
          </Button>
          <Button onClick={handleCloseExportDialog} disabled={isExporting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            className="export-btn"
            startIcon={
              isExporting ? <TrailLoading size={22} centered={false} /> : null
            }
            onClick={handleExport}
            disabled={isExporting || !isExportFilterComplete}
          >
            {isExporting ? "Exporting..." : "Export"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AllResponses;
