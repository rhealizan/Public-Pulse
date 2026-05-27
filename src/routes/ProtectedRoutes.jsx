import React from "react";
import { Navigate, Outlet, useLocation } from "react-router";

const ProtectedRoutes = ({ permission }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const access_permission = user?.role?.access_permission || [];
  const location = useLocation();

  if (permission && !access_permission.includes(permission)) {
    return <Navigate to="/forbidden" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoutes;
