import { Box, Typography } from "@mui/material";
import { Link, NavLink } from "react-router";
import Lottie from "lottie-react";
import notfound from "/src/assets/animation/NotFound.json";

const NotFound = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        gap: 0.5,
      }}
    >
      <Box sx={{ width: 400, height: 200 }}>
        <Lottie animationData={notfound} />
      </Box>
      <Typography
        sx={{ fontSize: 40, fontWeight: 700, color: "#2c2c2c", marginTop: 2 }}
      >
        404 - Page Not Found
      </Typography>
      <Typography
        sx={{
          fontSize: 16,
          color: "#6d6d6d",
          textAlign: "center",
          maxWidth: 500,
          marginTop: 1,
        }}
      >
        The page you are looking for doesn't exist or has been moved.
      </Typography>
      <NavLink
        to="/"
        style={{
          textDecoration: "none",
          padding: "10px 24px",
          backgroundColor: "#8b2f23",
          color: "white",
          borderRadius: "8px",
          marginTop: "12px",
          fontWeight: 600,
        }}
      >
        Back
      </NavLink>
    </Box>
  );
};

export default NotFound;
