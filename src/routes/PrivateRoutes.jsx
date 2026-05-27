import React from "react";
import { Navigate, useLocation } from "react-router";
import Login from "../pages/Login";

const PrivateRoutes = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const location = useLocation();

  if (user && location.pathname === "/login") {
    return <Navigate to="/dashboard" replace />;
  } else {
    return <Login />;
  }
};

export default PrivateRoutes;
