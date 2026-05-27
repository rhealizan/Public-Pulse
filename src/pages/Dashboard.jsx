import React, { use, useEffect, useState } from "react";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import Button from "@mui/material/Button";
import { Outlet, useNavigate } from "react-router";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import CloseIcon from "@mui/icons-material/Close";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import useMediaQuery from "@mui/material/useMediaQuery";
import "../styles/dashboard.css";
import { Box, Typography, Chip } from "@mui/material";
import { toast } from "sonner";
import ChangePasswordDialog from "./ChangePassword";
import ViewResponseModal from "../dialog/ViewResponseModal";
import Lottie from "lottie-react";
import analyticsAnimation from "../assets/animation/Analytics Yellow.json";
import searchUsersAnimation from "../assets/animation/search users.json";
import searchFilesAnimation from "../assets/animation/Searchfileswithmagnifying glass.json";
import {
  useGetSurveyQuery,
  useGetSubmittedSurveysQuery,
  useGetUsersQuery,
} from "../redux/api";
import NoDataFound from "./NoDataFound";
import TrailLoading from "../components/TrailLoading";

const Dashboard = () => {
  const [open, setOpen] = useState(false);
  const [openChangePassword, setOpenChangePassword] = useState(false);
  const [openViewResponse, setOpenViewResponse] = useState(false);
  const [isOpeningResponse, setIsOpeningResponse] = useState(false);
  const [selectedResponse, setSelectedResponse] = useState(null);
  const navigate = useNavigate();
  const isSmallScreen = useMediaQuery("(min-width:1000px)");
  const [user, setUser] = useState(null);
  const isUserReadOnly = localStorage.getItem("is_read_only") === "true";

  // Fetch submitted surveys
  const {
    data: submittedData,
    isLoading,
    isFetching,
  } = useGetSubmittedSurveysQuery({
    page: 1,
    per_page: 100,
  });

  const { data: usersData } = useGetUsersQuery({
    status: "active",
    page: 1,
    per_page: 1,
  });

  const { data: surveyData } = useGetSurveyQuery({
    status: "active",
    page: 1,
    per_page: 1,
  });

  const submittedPayload = submittedData?.data;
  const submittedSurveys = Array.isArray(submittedPayload?.data)
    ? submittedPayload.data
    : Array.isArray(submittedPayload)
      ? submittedPayload
      : [];

  const totalRecords = submittedPayload?.total || submittedSurveys.length || 0;
  const totalUsers = usersData?.data?.total || 0;
  const totalSurveyForms = surveyData?.data?.total || 0;

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Check for login success flag
    const loginSuccess = localStorage.getItem("loginSuccess");

    if (loginSuccess === "true") {
      toast.success("Login successful!", {
        duration: 3000,
      });
      localStorage.removeItem("loginSuccess"); // Remove flag after showing toast
    }

    // Check if password change is required
    const mustChangePassword = localStorage.getItem("mustChangePassword");
    if (mustChangePassword === "true") {
      setOpenChangePassword(true);
    }
  }, []);
  //Functions
  const onSurveyClick = () => {
    navigate("/surveypage");
  };

  const handleDialogOpen = () => {
    setOpen(true);
  };

  const handleDialogClose = () => {
    setOpen(false);
  };

  const handleViewResponse = (survey) => {
    setIsOpeningResponse(true);
    setSelectedResponse(null);
    setOpenViewResponse(true);
    setOpen(false);

    // Allow modal to render its loading UI before injecting response content.
    requestAnimationFrame(() => {
      setSelectedResponse(survey);
      setIsOpeningResponse(false);
    });
  };

  const handleBackToResponses = () => {
    setOpenViewResponse(false);
    setIsOpeningResponse(false);
    setOpen(true);
  };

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

  return (
    <Box className="main">
      {/* BODY */}
      <Box className="body">
        <Box className="dashboard-section">
          <Typography className="dashboard-title">Dashboard</Typography>
        </Box>

        <Box className="user-info">
          <Typography className="company">
            RDF Feed, Livestock & Foods, Inc.
          </Typography>
          <Typography className="greeting">Fresh Morning,</Typography>
          <Typography className="username">
            {user?.firstname ? user.firstname.toUpperCase() : "USER"}
          </Typography>
        </Box>

        {!isUserReadOnly && (
          <Box className={`action-buttons ${isSmallScreen ? "row" : "column"}`}>
            <Button
              className="btn-primary"
              endIcon={<ArrowForwardIosIcon />}
              onClick={onSurveyClick}
            >
              Take Survey
            </Button>

            <Button
              className="btn-outline"
              endIcon={<ArrowForwardIosIcon />}
              onClick={handleDialogOpen}
            >
              View Survey Response
            </Button>
          </Box>
        )}

        {isUserReadOnly && (
          <Box className="dashboard-stats-grid">
            <Card className="dashboard-stat-card">
              <Box className="dashboard-stat-media">
                <Lottie
                  animationData={analyticsAnimation}
                  loop
                  className="dashboard-stat-lottie"
                />
              </Box>
              <CardContent className="dashboard-stat-content">
                <Typography className="dashboard-stat-title">
                  Total Records
                </Typography>
                <Typography className="dashboard-stat-value">
                  {totalRecords}
                </Typography>
                <Typography
                  className="dashboard-stat-link"
                  onClick={() => navigate("/all-responses")}
                >
                  View Records
                </Typography>
              </CardContent>
            </Card>

            <Card className="dashboard-stat-card">
              <Box className="dashboard-stat-media">
                <Lottie
                  animationData={searchUsersAnimation}
                  loop
                  className="dashboard-stat-lottie"
                />
              </Box>
              <CardContent className="dashboard-stat-content">
                <Typography className="dashboard-stat-title">
                  Total Users
                </Typography>
                <Typography className="dashboard-stat-value">
                  {totalUsers}
                </Typography>
                <Typography
                  className="dashboard-stat-link"
                  onClick={() => navigate("/users")}
                >
                  Go to Users
                </Typography>
              </CardContent>
            </Card>

            <Card className="dashboard-stat-card">
              <Box className="dashboard-stat-media">
                <Lottie
                  animationData={searchFilesAnimation}
                  loop
                  className="dashboard-stat-lottie"
                />
              </Box>
              <CardContent className="dashboard-stat-content">
                <Typography className="dashboard-stat-title">
                  Total Survey Form
                </Typography>
                <Typography className="dashboard-stat-value">
                  {totalSurveyForms}
                </Typography>
                <Typography
                  className="dashboard-stat-link"
                  onClick={() => navigate("/surveypage")}
                >
                  Go to Survey Form
                </Typography>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* <Box className="stats-cards-container">
                    <Card className="stat-card">
                      <CardContent>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Total Responses
                        </Typography>
                        <Typography
                          variant="h4"
                          className="stat-value stat-value-primary"
                        >
                          {submittedSurveys.length || 0}
                        </Typography>
                      </CardContent>
                    </Card>
        
                    <Card className="stat-card">
                      <CardContent>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Completed
                        </Typography>
                        <Typography
                          variant="h4"
                          className="stat-value stat-value-completed"
                        >
                          {submittedSurveys.length || 0}
                        </Typography>
                      </CardContent>
                    </Card>
        
                    <Card className="stat-card">
                      <CardContent>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Partial
                        </Typography>
                        <Typography
                          variant="h4"
                          className="stat-value stat-value-partial"
                        >
                          0
                        </Typography>
                      </CardContent>
                    </Card>
        
                    <Card className="stat-card">
                      <CardContent>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Today's Responses
                        </Typography>
                        <Typography
                          variant="h4"
                          className="stat-value stat-value-today"
                        >
                          {
                            submittedSurveys.filter((survey) => {
                              const today = new Date().toDateString();
                              const surveyDate = new Date(
                                survey.date_taken,
                              ).toDateString();
                              return today === surveyDate;
                            }).length
                          }
                        </Typography>
                      </CardContent>
                    </Card>
                  </Box> */}
      </Box>

      {/* DIALOG - Survey Responses */}
      <Dialog
        open={open}
        onClose={handleDialogClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "12px",
            overflow: "hidden",
            minHeight: "70vh",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "linear-gradient(135deg, #8b4d42 0%, #a05a4d 100%)",
            color: "white",
            padding: "16px 24px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: "white",
              fontSize: "20px",
            }}
          >
            Survey Responses
          </Typography>
          <CloseIcon
            onClick={handleDialogClose}
            sx={{
              color: "white",
              fontSize: "28px",
              cursor: "pointer",
              padding: "4px",
              borderRadius: "50%",
              transition: "background-color 0.3s ease",
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.1)",
              },
            }}
          />
        </DialogTitle>

        <DialogContent
          dividers
          sx={{
            background: "linear-gradient(135deg, #f5f5f0 0%, #ebe8e0 100%)",
            padding: "32px",
            minHeight: "50vh",
          }}
        >
          {isLoading || isFetching ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "400px",
              }}
            >
              <TrailLoading size={100} />
            </Box>
          ) : submittedSurveys.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "400px",
              }}
            >
              <NoDataFound />
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: isSmallScreen
                  ? "repeat(auto-fill, minmax(170px, 170px))"
                  : "1fr",
                gap: "24px",
                padding: "8px",
                justifyContent: isSmallScreen ? "flex-start" : "center",
              }}
            >
              {submittedSurveys.map((survey, i) => (
                <Card
                  key={i}
                  onClick={() => handleViewResponse(survey)}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    width: "170px",
                    minWidth: "170px",
                    maxWidth: "170px",
                    minHeight: "220px",
                    borderRadius: "10px",
                    overflow: "hidden",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    background: "#f5f5f5",
                    cursor: "pointer",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: "0 6px 16px rgba(0, 0, 0, 0.2)",
                    },
                  }}
                >
                  {/* Card Header with Document Icon */}
                  <Box
                    sx={{
                      background:
                        "linear-gradient(135deg, #8b4513 0%, #5c2e0f 100%)",
                      padding: "28px 16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                      alignItems: "flex-start",
                      position: "relative",
                      borderTopLeftRadius: "10px",
                      borderTopRightRadius: "10px",
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        right: 0,
                        width: "40px",
                        height: "40px",
                        background:
                          "linear-gradient(135deg, transparent 50%, rgba(165, 108, 75, 0.6) 50%)",
                        borderTopRightRadius: "10px",
                      },
                    }}
                  >
                    {/* Icon Bullet Points */}
                    {[1, 2, 3].map((item) => (
                      <Box
                        key={item}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          width: "100%",
                          zIndex: 1,
                        }}
                      >
                        <Box
                          sx={{
                            width: "6px",
                            height: "6px",
                            background: "white",
                            borderRadius: "50%",
                            flexShrink: 0,
                          }}
                        />
                        <Box
                          sx={{
                            height: "2px",
                            background: "white",
                            borderRadius: "2px",
                            flex: 1,
                            maxWidth: "70px",
                          }}
                        />
                      </Box>
                    ))}
                  </Box>

                  {/* Card Content */}
                  <CardContent
                    sx={{
                      textAlign: "center",
                      flex: 1,
                      background: "white",
                      padding: "16px 12px !important",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontSize: "13px",
                        fontWeight: 700,
                        mb: "8px",
                        color: "#2c2c2c",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        lineHeight: 1.3,
                        textTransform: "uppercase",
                        letterSpacing: "0.3px",
                      }}
                    >
                      {survey.survey_form?.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "11px",
                        color: "#555",
                        lineHeight: 1.5,
                      }}
                    >
                      Date Taken: {formatDate(survey.date_taken)}
                    </Typography>
                    <Chip
                      label="Completed"
                      color="success"
                      size="small"
                      sx={{
                        fontSize: "10px",
                        height: "20px",
                        mt: "auto",
                      }}
                    />
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* VIEW RESPONSE MODAL */}
      <ViewResponseModal
        open={openViewResponse}
        setOpen={setOpenViewResponse}
        onBack={handleBackToResponses}
        responseData={selectedResponse}
        isLoadingResponse={isOpeningResponse}
      />

      {/* CHANGE PASSWORD DIALOG */}
      <ChangePasswordDialog
        open={openChangePassword}
        onClose={() => setOpenChangePassword(false)}
      />

      <Outlet />
    </Box>
  );
};

export default Dashboard;
