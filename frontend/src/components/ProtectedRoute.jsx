import React from "react";
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles = [] }) {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  // ==========================================
  // NO TOKEN
  // ==========================================
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // ==========================================
  // GET USER
  // ==========================================
  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Invalid user data in localStorage");
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    return <Navigate to="/login" replace />;
  }

  // ==========================================
  // USER NOT FOUND
  // ==========================================
  if (!user || !user.role) {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    return <Navigate to="/login" replace />;
  }

  // ==========================================
  // ROLE CHECK
  // ==========================================
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "Admin") {
      return <Navigate to="/admin" replace />;
    }

    if (user.role === "Teacher") {
      return <Navigate to="/teacher" replace />;
    }

    if (user.role === "Student") {
      return <Navigate to="/student" replace />;
    }

    // Unknown role
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    return <Navigate to="/login" replace />;
  }

  // ==========================================
  // AUTHORIZED
  // ==========================================
  return children;
}

export default ProtectedRoute;
