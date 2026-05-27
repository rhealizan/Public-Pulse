import React from "react";
import { Box, Typography } from "@mui/material";
import forbiddenLogo from "../assets/forbiddenLogo.png";
import { NavLink } from "react-router";

const Forbidden = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        gap: 2,
      }}
    >
      <img src={forbiddenLogo} alt="Forbidden" height={300} />
      <Typography sx={{ fontSize: 32, color: "#d32f2f", fontWeight: 600 }}>
        403 Forbidden
      </Typography>
      <Typography sx={{ fontSize: 18, color: "#666", textAlign: "center" }}>
        You are not authorized to access this resource.
      </Typography>
      <NavLink to="/">Back</NavLink>
    </Box>
  );
};

export default Forbidden;
