import "../styles/sidebar.css";
import Box from "@mui/material/Box";
import React, { useEffect, useRef, useState } from "react";
import PublicLogo from "../assets/PublicPulse.png";
import PublicLogoCollapsed from "../assets/PublicPulseCollapsed.png";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import FormatListBulletedOutlinedIcon from "@mui/icons-material/FormatListBulletedOutlined";
import Drawer from "@mui/material/Drawer";
import { NavLink, useLocation } from "react-router";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import { Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import Popper from "@mui/material/Popper";
import Paper from "@mui/material/Paper";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import ViewListOutlinedIcon from "@mui/icons-material/ViewListOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import PostAddOutlinedIcon from "@mui/icons-material/PostAddOutlined";
import QuestionAnswerOutlinedIcon from "@mui/icons-material/QuestionAnswerOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import ViewHeadlineOutlinedIcon from "@mui/icons-material/ViewHeadlineOutlined";
import SummarizeOutlinedIcon from "@mui/icons-material/SummarizeOutlined";
import FormatAlignJustifyOutlinedIcon from "@mui/icons-material/FormatAlignJustifyOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import HistoryEduOutlinedIcon from "@mui/icons-material/HistoryEduOutlined";
import FolderSharedOutlinedIcon from "@mui/icons-material/FolderSharedOutlined";
import AlignHorizontalLeftOutlinedIcon from "@mui/icons-material/AlignHorizontalLeftOutlined";

const SideBar = ({ isMobile, mobileOpen, onDrawerToggle, isCollapsed }) => {
  const location = useLocation();
  const [expandedAccordion, setExpandedAccordion] = useState(false);
  const [hoveredAccordion, setHoveredAccordion] = useState(false);
  const [accordionAnchorEl, setAccordionAnchorEl] = useState(null);
  const [showLabels, setShowLabels] = useState(!isCollapsed);
  const closeFlyoutTimeoutRef = useRef(null);
  const isTriggerHoveredRef = useRef(false);
  const isFlyoutHoveredRef = useRef(false);

  const permissions =
    JSON.parse(localStorage.getItem("user"))?.role?.access_permission || [];

  const surveyMenuItems = [
    {
      key: "survey-form",
      permission: "Survey Forms",
      to: "/surveypage",
      label: "Survey Form",
      Icon: FormatListBulletedOutlinedIcon,
    },
    {
      key: "create-survey",
      permission: "Create Survey",
      to: "/create-survey",
      label: "Create Survey",
      Icon: PostAddOutlinedIcon,
    },
  ].filter((item) => permissions.includes(item.permission));

  const hasSingleSurveyItem = surveyMenuItems.length === 1;
  const currentPath = location.pathname;

  const isMasterlistActive = [
    "/users",
    "/roles",
    "/charging",
    "/section-header",
    "/answers",
  ].some((path) => currentPath.startsWith(path));

  const isSurveyActive = surveyMenuItems.some((item) =>
    currentPath.startsWith(item.to),
  );

  const isRecordsActive = ["/all-responses", "/reports"].some((path) =>
    currentPath.startsWith(path),
  );

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedAccordion(isExpanded ? panel : false);
  };

  const clearFlyoutCloseTimeout = () => {
    if (closeFlyoutTimeoutRef.current) {
      clearTimeout(closeFlyoutTimeoutRef.current);
      closeFlyoutTimeoutRef.current = null;
    }
  };

  const closeFlyout = () => {
    clearFlyoutCloseTimeout();
    setHoveredAccordion(false);
    setAccordionAnchorEl(null);
    isTriggerHoveredRef.current = false;
    isFlyoutHoveredRef.current = false;
  };

  const openFlyout = (panel, anchor) => {
    if (hoveredAccordion === panel && accordionAnchorEl === anchor) {
      return;
    }
    clearFlyoutCloseTimeout();
    setHoveredAccordion(panel);
    setAccordionAnchorEl(anchor);
  };

  const handleCollapsedAccordionEnter = (panel) => (event) => {
    if (!isCollapsed) return;
    isTriggerHoveredRef.current = true;
    openFlyout(panel, event.currentTarget);
  };

  const handleCollapsedAccordionClick = (panel) => (event) => {
    if (!isCollapsed) return;

    event.preventDefault();
    event.stopPropagation();

    if (hoveredAccordion === panel) {
      closeFlyout();
      return;
    }

    openFlyout(panel, event.currentTarget);
  };

  const scheduleFlyoutClose = () => {
    if (!isCollapsed) return;
    clearFlyoutCloseTimeout();
    closeFlyoutTimeoutRef.current = setTimeout(() => {
      if (!isTriggerHoveredRef.current && !isFlyoutHoveredRef.current) {
        closeFlyout();
      }
    }, 220);
  };

  const handleCollapsedAccordionLeave = () => {
    if (!isCollapsed) return;
    isTriggerHoveredRef.current = false;
    scheduleFlyoutClose();
  };

  const handleFlyoutMouseEnter = () => {
    clearFlyoutCloseTimeout();
    isFlyoutHoveredRef.current = true;
  };

  const handleFlyoutMouseLeave = () => {
    isFlyoutHoveredRef.current = false;
    scheduleFlyoutClose();
  };

  const handleFlyoutItemClick = () => {
    closeFlyout();
    if (isMobile) {
      onDrawerToggle?.();
    }
  };

  const renderCollapsedAccordionFlyout = (panel) => {
    if (!isCollapsed || hoveredAccordion !== panel || !accordionAnchorEl) {
      return null;
    }

    return (
      <Popper
        open={hoveredAccordion === panel}
        anchorEl={accordionAnchorEl}
        placement="right-start"
        className="sidebar-flyout-popper"
        modifiers={[
          {
            name: "offset",
            options: {
              offset: [8, 0],
            },
          },
        ]}
      >
        <Paper
          className="sidebar-flyout-paper"
          onMouseEnter={handleFlyoutMouseEnter}
          onMouseLeave={handleFlyoutMouseLeave}
        >
          <List className="sidebar-flyout-list" disablePadding>
            {panel === "masterlist" && (
              <>
                {permissions.includes("User Management") && (
                  <ListItem disablePadding>
                    <NavLink
                      to="/users"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={handleFlyoutItemClick}
                          className={
                            isActive
                              ? "sidebar-flyout-item active"
                              : "sidebar-flyout-item"
                          }
                        >
                          <ListItemIcon className="sidebar-flyout-icon">
                            <GroupOutlinedIcon />
                          </ListItemIcon>
                          <ListItemText primary="User" />
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>
                )}

                {permissions.includes("Roles") && (
                  <ListItem disablePadding>
                    <NavLink
                      to="/roles"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={handleFlyoutItemClick}
                          className={
                            isActive
                              ? "sidebar-flyout-item active"
                              : "sidebar-flyout-item"
                          }
                        >
                          <ListItemIcon className="sidebar-flyout-icon">
                            <AdminPanelSettingsOutlinedIcon />
                          </ListItemIcon>
                          <ListItemText primary="Role" />
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>
                )}

                {permissions.includes("Charging") && (
                  <ListItem disablePadding>
                    <NavLink
                      to="/charging"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={handleFlyoutItemClick}
                          className={
                            isActive
                              ? "sidebar-flyout-item active"
                              : "sidebar-flyout-item"
                          }
                        >
                          <ListItemIcon className="sidebar-flyout-icon">
                            <BusinessOutlinedIcon />
                          </ListItemIcon>
                          <ListItemText primary="Charging" />
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>
                )}

                <ListItem disablePadding>
                  <NavLink
                    to="/section-header"
                    className={({ isActive }) =>
                      isActive ? "sidebar-link active" : "sidebar-link"
                    }
                  >
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={handleFlyoutItemClick}
                        className={
                          isActive
                            ? "sidebar-flyout-item active"
                            : "sidebar-flyout-item"
                        }
                      >
                        <ListItemIcon className="sidebar-flyout-icon">
                          <AlignHorizontalLeftOutlinedIcon />
                        </ListItemIcon>
                        <ListItemText primary="Section Header" />
                      </ListItemButton>
                    )}
                  </NavLink>
                </ListItem>

                <ListItem disablePadding>
                  <NavLink
                    to="/answers"
                    className={({ isActive }) =>
                      isActive ? "sidebar-link active" : "sidebar-link"
                    }
                  >
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={handleFlyoutItemClick}
                        className={
                          isActive
                            ? "sidebar-flyout-item active"
                            : "sidebar-flyout-item"
                        }
                      >
                        <ListItemIcon className="sidebar-flyout-icon">
                          <HistoryEduOutlinedIcon />
                        </ListItemIcon>
                        <ListItemText primary="Answer" />
                      </ListItemButton>
                    )}
                  </NavLink>
                </ListItem>
              </>
            )}

            {panel === "survey" && (
              <>
                {permissions.includes("Survey Forms") && (
                  <ListItem disablePadding>
                    <NavLink
                      to="/surveypage"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={handleFlyoutItemClick}
                          className={
                            isActive
                              ? "sidebar-flyout-item active"
                              : "sidebar-flyout-item"
                          }
                        >
                          <ListItemIcon className="sidebar-flyout-icon">
                            <FormatListBulletedOutlinedIcon />
                          </ListItemIcon>
                          <ListItemText primary="Survey Form" />
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>
                )}

                {permissions.includes("Create Survey") && (
                  <ListItem disablePadding>
                    <NavLink
                      to="/create-survey"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={handleFlyoutItemClick}
                          className={
                            isActive
                              ? "sidebar-flyout-item active"
                              : "sidebar-flyout-item"
                          }
                        >
                          <ListItemIcon className="sidebar-flyout-icon">
                            <PostAddOutlinedIcon />
                          </ListItemIcon>
                          <ListItemText primary="Create Survey" />
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>
                )}
              </>
            )}

            {panel === "records" && (
              <>
                <ListItem disablePadding>
                  <NavLink
                    to="/all-responses"
                    className={({ isActive }) =>
                      isActive ? "sidebar-link active" : "sidebar-link"
                    }
                  >
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={handleFlyoutItemClick}
                        className={
                          isActive
                            ? "sidebar-flyout-item active"
                            : "sidebar-flyout-item"
                        }
                      >
                        <ListItemIcon className="sidebar-flyout-icon">
                          <FolderSharedOutlinedIcon />
                        </ListItemIcon>
                        <ListItemText primary="All Response" />
                      </ListItemButton>
                    )}
                  </NavLink>
                </ListItem>

                <ListItem disablePadding>
                  <NavLink
                    to="/reports"
                    className={({ isActive }) =>
                      isActive ? "sidebar-link active" : "sidebar-link"
                    }
                  >
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={handleFlyoutItemClick}
                        className={
                          isActive
                            ? "sidebar-flyout-item active"
                            : "sidebar-flyout-item"
                        }
                      >
                        <ListItemIcon className="sidebar-flyout-icon">
                          <SummarizeOutlinedIcon />
                        </ListItemIcon>
                        <ListItemText primary="Report" />
                      </ListItemButton>
                    )}
                  </NavLink>
                </ListItem>
              </>
            )}
          </List>
        </Paper>
      </Popper>
    );
  };

  useEffect(() => {
    if (!isCollapsed) {
      closeFlyout();
    }

    return () => {
      clearFlyoutCloseTimeout();
    };
  }, [isCollapsed]);

  useEffect(() => {
    let labelTimeout;

    if (!isCollapsed) {
      setShowLabels(true);
    } else {
      labelTimeout = setTimeout(() => {
        setShowLabels(false);
      }, 180);
    }

    return () => {
      if (labelTimeout) {
        clearTimeout(labelTimeout);
      }
    };
  }, [isCollapsed]);

  const renderSidebarLabel = (primary) => {
    if (!showLabels) return null;

    return (
      <ListItemText
        primary={primary}
        className={
          isCollapsed
            ? "sidebar-label sidebar-label-collapsed"
            : "sidebar-label"
        }
      />
    );
  };

  const sidebarWidth = isCollapsed ? 70 : 300;

  const drawerContent = (
    <Box
      className={
        isCollapsed ? "sidebar-root sidebar-collapsed" : "sidebar-root"
      }
    >
      <Box className="sidebar-logo-wrapper">
        <Box className="sidebar-logo-box">
          <img
            src={isCollapsed ? PublicLogoCollapsed : PublicLogo}
            alt="Public Logo"
            className="sidebar-logo-image"
          />
        </Box>
      </Box>
      <Box className="sidebar-menu">
        <List>
          {permissions.includes("Dashboard") && (
            <ListItem disablePadding>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive ? "sidebar-link active" : "sidebar-link"
                }
              >
                {({ isActive }) => (
                  <ListItemButton
                    onClick={isMobile ? onDrawerToggle : undefined}
                    className="sidebar-item"
                    sx={{
                      justifyContent: isCollapsed ? "center" : "flex-start",
                    }}
                  >
                    <ListItemIcon
                      className={
                        isActive ? "sidebar-icon active" : "sidebar-icon"
                      }
                      sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                    >
                      <DashboardOutlinedIcon />
                    </ListItemIcon>
                    {renderSidebarLabel("Dashboard")}
                  </ListItemButton>
                )}
              </NavLink>
            </ListItem>
          )}

          {permissions.includes("Masterlist Management") && (
            <Accordion
              expanded={!isCollapsed && expandedAccordion === "masterlist"}
              onChange={
                !isCollapsed ? handleAccordionChange("masterlist") : undefined
              }
              disableGutters
              elevation={0}
              square
              className="sidebar-accordion"
            >
              <AccordionSummary
                onMouseEnter={handleCollapsedAccordionEnter("masterlist")}
                onMouseLeave={handleCollapsedAccordionLeave}
                sx={{
                  "& .MuiAccordionSummary-expandIconWrapper": {
                    pointerEvents: "none",
                  },
                }}
                className="sidebar-accordion-summary"
              >
                <ListItemButton
                  onClick={(event) => {
                    if (isCollapsed) {
                      handleCollapsedAccordionClick("masterlist")(event);
                      return;
                    }
                    if (isMobile) {
                      onDrawerToggle();
                    }
                  }}
                  className={`sidebar-item${isMasterlistActive ? " active" : ""}`}
                  sx={{ justifyContent: isCollapsed ? "center" : "flex-start" }}
                >
                  <ListItemIcon
                    className={
                      isMasterlistActive
                        ? "sidebar-icon active"
                        : "sidebar-icon"
                    }
                    sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                  >
                    <ViewListOutlinedIcon />
                  </ListItemIcon>
                  {!isCollapsed ? (
                    <Box className="sidebar-label-with-icon">
                      {renderSidebarLabel("Masterlist")}
                      <ExpandMoreIcon className="sidebar-expand-icon" />
                    </Box>
                  ) : null}
                </ListItemButton>
              </AccordionSummary>

              <AccordionDetails className="sidebar-accordion-details">
                <List disablePadding>
                  {permissions.includes("User Management") && (
                    <ListItem disablePadding>
                      <NavLink
                        to="/users"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link active" : "sidebar-link"
                        }
                      >
                        {({ isActive }) => (
                          <ListItemButton
                            onClick={isMobile ? onDrawerToggle : undefined}
                            className="sidebar-item"
                            sx={{
                              justifyContent: isCollapsed
                                ? "center"
                                : "flex-start",
                            }}
                          >
                            <ListItemIcon
                              className={
                                isActive
                                  ? "sidebar-icon active"
                                  : "sidebar-icon"
                              }
                              sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                            >
                              <GroupOutlinedIcon />
                            </ListItemIcon>
                            {renderSidebarLabel("User")}
                          </ListItemButton>
                        )}
                      </NavLink>
                    </ListItem>
                  )}

                  {permissions.includes("Roles") && (
                    <ListItem disablePadding>
                      <NavLink
                        to="/roles"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link active" : "sidebar-link"
                        }
                      >
                        {({ isActive }) => (
                          <ListItemButton
                            onClick={isMobile ? onDrawerToggle : undefined}
                            className="sidebar-item"
                            sx={{
                              justifyContent: isCollapsed
                                ? "center"
                                : "flex-start",
                            }}
                          >
                            <ListItemIcon
                              className={
                                isActive
                                  ? "sidebar-icon active"
                                  : "sidebar-icon"
                              }
                              sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                            >
                              <AdminPanelSettingsOutlinedIcon />
                            </ListItemIcon>
                            {renderSidebarLabel("Role")}
                          </ListItemButton>
                        )}
                      </NavLink>
                    </ListItem>
                  )}

                  {permissions.includes("Charging") && (
                    <ListItem disablePadding>
                      <NavLink
                        to="/charging"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link active" : "sidebar-link"
                        }
                      >
                        {({ isActive }) => (
                          <ListItemButton
                            onClick={isMobile ? onDrawerToggle : undefined}
                            className="sidebar-item"
                            sx={{
                              justifyContent: isCollapsed
                                ? "center"
                                : "flex-start",
                            }}
                          >
                            <ListItemIcon
                              className={
                                isActive
                                  ? "sidebar-icon active"
                                  : "sidebar-icon"
                              }
                              sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                            >
                              <BusinessOutlinedIcon />
                            </ListItemIcon>
                            {renderSidebarLabel("Charging")}
                          </ListItemButton>
                        )}
                      </NavLink>
                    </ListItem>
                  )}

                  <ListItem disablePadding>
                    <NavLink
                      to="/section-header"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={isMobile ? onDrawerToggle : undefined}
                          className="sidebar-item"
                          sx={{
                            justifyContent: isCollapsed
                              ? "center"
                              : "flex-start",
                          }}
                        >
                          <ListItemIcon
                            className={
                              isActive ? "sidebar-icon active" : "sidebar-icon"
                            }
                            sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                          >
                            <AlignHorizontalLeftOutlinedIcon />
                          </ListItemIcon>
                          {renderSidebarLabel("Section Header")}
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>

                  <ListItem disablePadding>
                    <NavLink
                      to="/answers"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={isMobile ? onDrawerToggle : undefined}
                          className="sidebar-item"
                          sx={{
                            justifyContent: isCollapsed
                              ? "center"
                              : "flex-start",
                          }}
                        >
                          <ListItemIcon
                            className={
                              isActive ? "sidebar-icon active" : "sidebar-icon"
                            }
                            sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                          >
                            <HistoryEduOutlinedIcon />
                          </ListItemIcon>
                          {renderSidebarLabel("Answer")}
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>
          )}

          {renderCollapsedAccordionFlyout("masterlist")}

          {surveyMenuItems.length > 0 &&
            (hasSingleSurveyItem ? (
              <ListItem disablePadding>
                <NavLink
                  to={surveyMenuItems[0].to}
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                >
                  {({ isActive }) => {
                    const SurveyIcon = surveyMenuItems[0].Icon;
                    return (
                      <ListItemButton
                        onClick={isMobile ? onDrawerToggle : undefined}
                        className="sidebar-item"
                        sx={{
                          justifyContent: isCollapsed ? "center" : "flex-start",
                        }}
                      >
                        <ListItemIcon
                          className={
                            isActive ? "sidebar-icon active" : "sidebar-icon"
                          }
                          sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                        >
                          <SurveyIcon />
                        </ListItemIcon>
                        {renderSidebarLabel(surveyMenuItems[0].label)}
                      </ListItemButton>
                    );
                  }}
                </NavLink>
              </ListItem>
            ) : (
              <>
                <Accordion
                  expanded={!isCollapsed && expandedAccordion === "survey"}
                  onChange={
                    !isCollapsed ? handleAccordionChange("survey") : undefined
                  }
                  disableGutters
                  elevation={0}
                  square
                  className="sidebar-accordion"
                >
                  <AccordionSummary
                    onMouseEnter={handleCollapsedAccordionEnter("survey")}
                    onMouseLeave={handleCollapsedAccordionLeave}
                    className="sidebar-accordion-summary"
                  >
                    <ListItemButton
                      onClick={(event) => {
                        if (isCollapsed) {
                          handleCollapsedAccordionClick("survey")(event);
                          return;
                        }
                        if (isMobile) {
                          onDrawerToggle();
                        }
                      }}
                      className={`sidebar-item${isSurveyActive ? " active" : ""}`}
                      sx={{
                        justifyContent: isCollapsed ? "center" : "flex-start",
                      }}
                    >
                      <ListItemIcon
                        className={
                          isSurveyActive
                            ? "sidebar-icon active"
                            : "sidebar-icon"
                        }
                        sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                      >
                        <ArticleOutlinedIcon />
                      </ListItemIcon>
                      {!isCollapsed ? (
                        <Box className="sidebar-label-with-icon">
                          {renderSidebarLabel("Survey")}
                          <ExpandMoreIcon className="sidebar-expand-icon" />
                        </Box>
                      ) : null}
                    </ListItemButton>
                  </AccordionSummary>

                  <AccordionDetails className="sidebar-accordion-details">
                    <List disablePadding>
                      {surveyMenuItems.map((item) => {
                        const ItemIcon = item.Icon;
                        return (
                          <ListItem disablePadding key={item.key}>
                            <NavLink
                              to={item.to}
                              className={({ isActive }) =>
                                isActive
                                  ? "sidebar-link active"
                                  : "sidebar-link"
                              }
                            >
                              {({ isActive }) => (
                                <ListItemButton
                                  onClick={
                                    isMobile ? onDrawerToggle : undefined
                                  }
                                  className="sidebar-item"
                                  sx={{
                                    justifyContent: isCollapsed
                                      ? "center"
                                      : "flex-start",
                                  }}
                                >
                                  <ListItemIcon
                                    className={
                                      isActive
                                        ? "sidebar-icon active"
                                        : "sidebar-icon"
                                    }
                                    sx={{
                                      minWidth: isCollapsed ? "auto" : "56px",
                                    }}
                                  >
                                    <ItemIcon />
                                  </ListItemIcon>
                                  {renderSidebarLabel(item.label)}
                                </ListItemButton>
                              )}
                            </NavLink>
                          </ListItem>
                        );
                      })}
                    </List>
                  </AccordionDetails>
                </Accordion>

                {renderCollapsedAccordionFlyout("survey")}
              </>
            ))}

          {permissions.includes("Report Management") && (
            <Accordion
              expanded={!isCollapsed && expandedAccordion === "records"}
              onChange={
                !isCollapsed ? handleAccordionChange("records") : undefined
              }
              disableGutters
              elevation={0}
              square
              className="sidebar-accordion"
            >
              <AccordionSummary
                onMouseEnter={handleCollapsedAccordionEnter("records")}
                onMouseLeave={handleCollapsedAccordionLeave}
                className="sidebar-accordion-summary"
              >
                <ListItemButton
                  onClick={(event) => {
                    if (isCollapsed) {
                      handleCollapsedAccordionClick("records")(event);
                      return;
                    }
                    if (isMobile) {
                      onDrawerToggle();
                    }
                  }}
                  className={`sidebar-item${isRecordsActive ? " active" : ""}`}
                  sx={{ justifyContent: isCollapsed ? "center" : "flex-start" }}
                >
                  <ListItemIcon
                    className={
                      isRecordsActive ? "sidebar-icon active" : "sidebar-icon"
                    }
                    sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                  >
                    <AssessmentOutlinedIcon />
                  </ListItemIcon>
                  {!isCollapsed ? (
                    <Box className="sidebar-label-with-icon">
                      {renderSidebarLabel("Record")}
                      <ExpandMoreIcon className="sidebar-expand-icon" />
                    </Box>
                  ) : null}
                </ListItemButton>
              </AccordionSummary>

              <AccordionDetails className="sidebar-accordion-details">
                <List disablePadding>
                  <ListItem disablePadding>
                    <NavLink
                      to="/all-responses"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={isMobile ? onDrawerToggle : undefined}
                          className="sidebar-item"
                          sx={{
                            justifyContent: isCollapsed
                              ? "center"
                              : "flex-start",
                          }}
                        >
                          <ListItemIcon
                            className={
                              isActive ? "sidebar-icon active" : "sidebar-icon"
                            }
                            sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                          >
                            <FolderSharedOutlinedIcon />
                          </ListItemIcon>
                          {renderSidebarLabel("All Response")}
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>

                  <ListItem disablePadding>
                    <NavLink
                      to="/reports"
                      className={({ isActive }) =>
                        isActive ? "sidebar-link active" : "sidebar-link"
                      }
                    >
                      {({ isActive }) => (
                        <ListItemButton
                          onClick={isMobile ? onDrawerToggle : undefined}
                          className="sidebar-item"
                          sx={{
                            justifyContent: isCollapsed
                              ? "center"
                              : "flex-start",
                          }}
                        >
                          <ListItemIcon
                            className={
                              isActive ? "sidebar-icon active" : "sidebar-icon"
                            }
                            sx={{ minWidth: isCollapsed ? "auto" : "56px" }}
                          >
                            <SummarizeOutlinedIcon />
                          </ListItemIcon>
                          {renderSidebarLabel("Report")}
                        </ListItemButton>
                      )}
                    </NavLink>
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>
          )}

          {renderCollapsedAccordionFlyout("records")}
        </List>
      </Box>
    </Box>
  );

  return (
    <Box component="nav">
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={onDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: 300 },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Box
          sx={{
            display: { xs: "none", md: "block" },
            width: sidebarWidth,
            flexShrink: 0,
            height: "100vh",
            boxShadow: 5,
            position: "sticky",
            top: 0,
            transition: "width 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
            overflow: "hidden",
          }}
        >
          {drawerContent}
        </Box>
      )}
    </Box>
  );
};

export default SideBar;
