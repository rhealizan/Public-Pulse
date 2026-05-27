import React, { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { toast } from "sonner";
import { useExportReportMutation, useGetReportsQuery } from "../redux/api";
import NoDataFound from "./NoDataFound";
import "../styles/reports.css";
import TrailLoading from "../components/TrailLoading";

const Reports = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [exportReport, { isLoading: isExporting }] = useExportReportMutation();

  const { data, isLoading, isFetching, isError } = useGetReportsQuery({
    status: "active",
    per_page: 1000,
  });

  const reportRows = useMemo(() => {
    if (Array.isArray(data?.data?.data)) return data.data.data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  }, [data]);

  const surveyReports = useMemo(() => {
    const surveyMap = new Map();

    reportRows.forEach((row) => {
      const surveyId = row?.survey_form?.id || row?.survey_form_id;
      if (!surveyId) return;

      if (!surveyMap.has(surveyId)) {
        surveyMap.set(surveyId, {
          id: surveyId,
          name: row?.survey_form?.name || `Survey ${surveyId}`,
          date_start: row?.survey_form?.date_start || null,
          date_end: row?.survey_form?.date_end || null,
          chargingReports: [],
        });
      }

      surveyMap.get(surveyId).chargingReports.push({
        id: row?.id,
        charging:
          row?.charging?.name || `Charging ${row?.charging_id || "N/A"}`,
        totalResponse: Number(row?.total_responses || 0),
        totalEmployees: Number(row?.total_employees || 0),
        percentage: row?.percentage,
      });
    });

    return Array.from(surveyMap.values()).sort((a, b) => b.id - a.id);
  }, [reportRows]);

  const filteredSurveys = useMemo(
    () =>
      surveyReports.filter((survey) =>
        survey.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [surveyReports, searchQuery],
  );

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getPercentage = (totalResponse, totalEmployees, percentage) => {
    if (percentage !== undefined && percentage !== null && percentage !== "") {
      const parsedPercentage = Number(percentage);
      if (!Number.isNaN(parsedPercentage)) {
        return `${parsedPercentage.toFixed(2)}%`;
      }
    }

    if (!totalEmployees) return "0.00%";
    return `${((totalResponse / totalEmployees) * 100).toFixed(2)}%`;
  };

  const sanitizeFilenamePart = (value) =>
    String(value || "report")
      .trim()
      .replace(/[\\/:*?"<>|]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase() || "report";

  const getExportDateSuffix = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
  };

  const handleOpenDialog = (survey) => {
    setSelectedSurvey(survey);
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setSelectedSurvey(null);
  };

  const handleExport = async () => {
    if (!selectedSurvey?.id) {
      toast.error("Unable to export report. Survey form is missing.");
      return;
    }

    try {
      const result = await exportReport({ survey_form_id: selectedSurvey.id });

      if (result.error) {
        throw result.error;
      }

      const blob = result?.data;
      if (!(blob instanceof Blob)) {
        throw new Error("Invalid export file received.");
      }

      const surveyTitlePart = sanitizeFilenamePart(selectedSurvey?.name);
      const exportDatePart = getExportDateSuffix();
      const filename = `${surveyTitlePart}-${exportDatePart}.xlsx`;

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      toast.success("Report exported successfully.");
    } catch (error) {
      const message =
        error?.data?.message ||
        error?.error ||
        "Unable to export report. Please try again.";
      toast.error(message);
    }
  };

  return (
    <Box className="main">
      <Box className="reports-body">
        <Box className="reports-header">
          <Box>
            <Typography className="reports-title">Report</Typography>
          </Box>
          <TextField
            className="reports-search"
            placeholder="Search survey forms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {isLoading || isFetching ? (
          <Box className="reports-empty-container">
            <TrailLoading size={84} />
          </Box>
        ) : isError ? (
          <Box className="reports-empty-container">
            <Box className="reports-animation-wrapper">
              <NoDataFound />
            </Box>
            <Typography className="reports-message reports-message-error">
              Failed to load reports. Please try again.
            </Typography>
          </Box>
        ) : filteredSurveys.length === 0 ? (
          <Box className="reports-empty-container">
            <Box className="reports-animation-wrapper">
              <NoDataFound />
            </Box>
            <Typography className="reports-message reports-message-muted">
              No survey forms found.
            </Typography>
          </Box>
        ) : (
          <Box className="reports-card-container">
            {filteredSurveys.map((survey) => (
              <Button key={survey.id} onClick={() => handleOpenDialog(survey)}>
                <Card className="reports-card">
                  <Box className="reports-card-header">
                    <Box className="reports-card-icon">
                      <Box className="icon-bullet"></Box>
                      <Box className="icon-line"></Box>
                    </Box>
                    <Box className="reports-card-icon">
                      <Box className="icon-bullet"></Box>
                      <Box className="icon-line"></Box>
                    </Box>
                    <Box className="reports-card-icon">
                      <Box className="icon-bullet"></Box>
                      <Box className="icon-line"></Box>
                    </Box>
                  </Box>

                  <Box className="reports-card-content">
                    <CardContent>
                      <Typography
                        variant="subtitle1"
                        className="reports-card-title"
                      >
                        {survey.name}
                      </Typography>
                      <Typography variant="body2" className="reports-card-date">
                        Date Start: {formatDate(survey.date_start)}
                      </Typography>
                      <Typography variant="body2" className="reports-card-date">
                        Date End: {formatDate(survey.date_end)}
                      </Typography>
                    </CardContent>
                  </Box>
                </Card>
              </Button>
            ))}
          </Box>
        )}

        <Dialog
          open={open}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{ className: "reports-dialog-paper" }}
        >
          <DialogTitle className="reports-dialog-title">
            <Typography className="reports-dialog-subtitle">
              {selectedSurvey?.name || ""}
            </Typography>
            <IconButton
              onClick={handleCloseDialog}
              className="reports-dialog-close"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent className="reports-dialog-content" dividers>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Charging</TableCell>
                    <TableCell align="right">Total Response</TableCell>
                    <TableCell align="right">Total Employees</TableCell>
                    <TableCell align="right">Percentage</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {(selectedSurvey?.chargingReports || []).map((row) => (
                    <TableRow key={`${selectedSurvey?.id}-${row.id}`}>
                      <TableCell>{row.charging}</TableCell>
                      <TableCell align="right">{row.totalResponse}</TableCell>
                      <TableCell align="right">{row.totalEmployees}</TableCell>
                      <TableCell align="right">
                        {getPercentage(
                          row.totalResponse,
                          row.totalEmployees,
                          row.percentage,
                        )}
                      </TableCell>
                    </TableRow>
                  ))}

                  {(selectedSurvey?.chargingReports || []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        No charging report data available.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>

          <DialogActions className="reports-dialog-actions">
            <Button
              variant="contained"
              startIcon={<FileDownloadOutlinedIcon />}
              onClick={handleExport}
              className="reports-export-button"
              disabled={isExporting}
            >
              {isExporting ? "EXPORTING..." : "EXPORT"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default Reports;
