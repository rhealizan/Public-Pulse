import { Box, Toolbar } from "@mui/material";
import React, { useState } from "react";
import { Outlet } from "react-router";
import SideBar from "../components/SideBar";
import ToolBar from "../components/ToolBar";

const Layout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleToggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        width: "100%",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <SideBar isCollapsed={isCollapsed} />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <ToolBar onToggleSidebar={handleToggleSidebar} />
        <Box sx={{ flex: 1, overflow: "hidden" }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
