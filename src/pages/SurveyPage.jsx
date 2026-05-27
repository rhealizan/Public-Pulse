import Box from "@mui/material/Box";
import React, { useState, useEffect } from "react";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import {
  Button,
  TextField,
  InputAdornment,
  Pagination,
  FormControl,
  MenuItem,
  Select,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useSearchParams } from "react-router";
import TakeSurveyModal from "../dialog/TakeSurveyModal";
import { useGetSurveyQuery, useGetSubmittedSurveysQuery } from "../redux/api";
import { toast } from "sonner";
import NoDataFound from "./NoDataFound";
import "../styles/surveypage.css";
import TrailLoading from "../components/TrailLoading";

const SurveyPage = () => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSurveyId, setSelectedSurveyId] = useState(null);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [searchParams] = useSearchParams();

  // Check if user is read-only (view only)
  // is_read_only: true = View Only, false = Regular user (respondent who can submit)
  const readOnlyValue = localStorage.getItem("is_read_only");
  const userObject = JSON.parse(localStorage.getItem("user") || "{}");

  const isUserAdmin = userObject?.role?.name === "Admin";

  // Debug logging - DELETE THIS AFTER TESTING

  // Convert to boolean - handle both string and boolean values
  const isUserReadOnly =
    readOnlyValue === "true" ||
    readOnlyValue === "1" ||
    readOnlyValue === 1 ||
    readOnlyValue === true;

  // Fetch active surveys
  const {
    data: surveysData,
    isLoading,
    isFetching,
    isError,
  } = useGetSurveyQuery({
    status: "active",
    page,
    per_page: rowsPerPage,
    search: searchQuery,
  });

  // Fetch submitted surveys for current user
  const {
    data: submittedSurveysData,
    isLoading: isLoadingSubmitted,
    isError: isErrorSubmitted,
    error: submittedError,
  } = useGetSubmittedSurveysQuery({
    pagination: "none",
  });

  // Log any errors with fetching submitted surveys
  React.useEffect(() => {
    if (isErrorSubmitted) {
    }
    if (isLoadingSubmitted) {
    }
  }, [isErrorSubmitted, submittedError, isLoadingSubmitted]);

  // const surveys = surveysData?.data || [];
  const surveys = Array.isArray(surveysData?.data?.data)
    ? surveysData.data.data
    : [];
  const pagination = surveysData?.data || {};

  // Get array of submitted survey form IDs for current user
  const submittedSurveyIds = React.useMemo(() => {
    // Try multiple possible data structures
    let submittedData = [];

    if (submittedSurveysData?.data) {
      if (Array.isArray(submittedSurveysData.data)) {
        submittedData = submittedSurveysData.data;
      } else if (
        submittedSurveysData.data.data &&
        Array.isArray(submittedSurveysData.data.data)
      ) {
        submittedData = submittedSurveysData.data.data;
      }
    }

    const ids = submittedData
      .map((item) => {
        // Handle both string and number IDs
        const id = parseInt(
          item.survey_form_id || item.survey_form?.id || item.surveyFormId,
        );
        return isNaN(id) ? null : id;
      })
      .filter((id) => id !== null);

    return ids;
  }, [submittedSurveysData]);

  // Check if a survey has been submitted
  const isSurveySubmitted = (surveyId) => {
    const isSubmitted = submittedSurveyIds.includes(parseInt(surveyId));
    return isSubmitted;
  };

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  const handlePageChange = (_, nextPage) => {
    setPage(nextPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  };

  // Handle opening dialog when redirected from create survey
  useEffect(() => {
    const surveyId = searchParams.get("surveyId");
    if (surveyId && surveys.length > 0) {
      const survey = surveys.find((s) => s.id === parseInt(surveyId));
      if (survey) {
        setSelectedSurveyId(parseInt(surveyId));
        setOpen(true);
      }
    }
  }, [searchParams, surveys]);

  //Functions
  const handleOpenDialog = (surveyId) => {
    // Find the survey to check its dates
    const survey = surveys.find((s) => s.id === surveyId);

    if (!survey) return;

    // Check survey period for all users
    const currentDate = new Date();
    const startDate = new Date(survey.date_start);
    const endDate = new Date(survey.date_end);
    // Set end date to end of day for proper comparison
    endDate.setHours(23, 59, 59, 999);

    if (currentDate < startDate && !isUserReadOnly) {
      toast.info("Survey Not Yet Available", {
        description: `This survey will be available starting ${formatDate(survey.date_start)}.`,
      });
      return;
    }

    if (currentDate > endDate && !isUserReadOnly) {
      toast.info("Survey Period Ended", {
        description: `This survey ended on ${formatDate(survey.date_end)}.`,
      });
      return;
    }

    // Only check for submitted surveys if user is NOT read-only
    // View-only users can open any survey
    if (!isUserReadOnly && isSurveySubmitted(surveyId)) {
      toast.info("Already Submitted", {
        description: "You have already submitted this survey.",
      });
      return;
    }

    setSelectedSurveyId(surveyId);
    setOpen(true);
  };

  // Filter surveys based on search query
  const filteredSurveys = surveys.filter((survey) =>
    survey.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const totalResults = pagination.total || 0;
  const currentPage = pagination.current_page || page;
  const totalPages = pagination.last_page || 1;
  const pageFrom = pagination.from || 0;
  const pageTo = pagination.to || 0;

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Box className="main">
      <Box className="survey-body">
        <Box className="survey-header">
          <Box>
            <Typography className="survey-title">Survey Management</Typography>
            <Typography className="survey-subtitle"></Typography>
          </Box>
          <TextField
            className="survey-search"
            placeholder="Search surveys..."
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

        {!isUserReadOnly && (
          <Typography className="survey-readonly-note">
            Responses can be viewed in the Dashboard
          </Typography>
        )}

        {isLoading || isFetching ? (
          <Box className="survey-loading-container">
            <TrailLoading size={90} />
          </Box>
        ) : isError ? (
          <Box className="survey-error-container">
            <Box className="survey-animation-wrapper">
              <NoDataFound />
            </Box>
            <Typography className="survey-message survey-message-error">
              Failed to load surveys. Please try again.
            </Typography>
          </Box>
        ) : filteredSurveys.length === 0 ? (
          <Box className="survey-empty-container">
            <Box className="survey-animation-wrapper">
              <NoDataFound />
            </Box>
            <Typography className="survey-message survey-message-muted">
              {searchQuery
                ? "No surveys found matching your search."
                : "No active surveys available."}
            </Typography>
          </Box>
        ) : (
          <Box className="survey-card-container">
            {filteredSurveys.map((survey) => {
              const isSubmitted = isSurveySubmitted(survey.id);

              // Check survey dates
              const currentDate = new Date();
              const startDate = new Date(survey.date_start);
              const endDate = new Date(survey.date_end);
              endDate.setHours(23, 59, 59, 999);

              const isNotYetAvailable = currentDate < startDate;
              const isPastDueDate = currentDate > endDate;

              // Show grayscale for:
              // - Regular users (not view_only) who submitted
              // - Regular users (not view_only) accessing surveys that are past due or not yet available
              // - View_only users can see all surveys without grayscale restrictions
              const shouldShowGrayscale =
                !isUserReadOnly &&
                (isSubmitted || isPastDueDate || isNotYetAvailable);

              return (
                <Button
                  key={survey.id}
                  onClick={() => handleOpenDialog(survey.id)}
                >
                  <Card
                    className={`survey-card ${shouldShowGrayscale ? "survey-card-submitted" : ""}`}
                  >
                    <Box className="survey-card-header">
                      <Box className="survey-card-icon">
                        <Box className="icon-bullet"></Box>
                        <Box className="icon-line"></Box>
                      </Box>
                      <Box className="survey-card-icon">
                        <Box className="icon-bullet"></Box>
                        <Box className="icon-line"></Box>
                      </Box>
                      <Box className="survey-card-icon">
                        <Box className="icon-bullet"></Box>
                        <Box className="icon-line"></Box>
                      </Box>
                    </Box>
                    <Box className="survey-card-content">
                      <CardContent>
                        <Typography
                          variant="subtitle1"
                          className="survey-card-title"
                        >
                          {survey.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          className="survey-card-date"
                        >
                          Date Start: {formatDate(survey.date_start)}
                        </Typography>
                        <Typography
                          variant="body2"
                          className="survey-card-date"
                        >
                          Date End: {formatDate(survey.date_end)}
                        </Typography>
                      </CardContent>
                    </Box>
                    {shouldShowGrayscale && (
                      <Box
                        className={`submitted-badge ${isPastDueDate ? "closed-badge" : ""} ${isNotYetAvailable ? "not-available-badge" : ""}`}
                      >
                        <Typography variant="caption">
                          {isNotYetAvailable
                            ? "Not Yet Available"
                            : isPastDueDate
                              ? "Closed"
                              : "Submitted"}
                        </Typography>
                      </Box>
                    )}
                  </Card>
                </Button>
              );
            })}
          </Box>
        )}

        {!isLoading && !isFetching && !isError && totalResults > 0 && (
          <Box className="survey-pagination-container">
            <Typography className="survey-pagination-summary">
              Showing {pageFrom} to {pageTo} of {totalResults} surveys
            </Typography>

            <Box className="survey-pagination-controls">
              <FormControl size="small" className="survey-pagination-select">
                <Select value={rowsPerPage} onChange={handleRowsPerPageChange}>
                  {[10, 20, 50, 100].map((option) => (
                    <MenuItem key={option} value={option}>
                      {option} / page
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Pagination
                color="primary"
                shape="rounded"
                showFirstButton
                showLastButton
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
              />
            </Box>
          </Box>
        )}

        <TakeSurveyModal
          open={open}
          setOpen={setOpen}
          surveyId={selectedSurveyId}
        />
      </Box>
    </Box>
  );
};

export default SurveyPage;
