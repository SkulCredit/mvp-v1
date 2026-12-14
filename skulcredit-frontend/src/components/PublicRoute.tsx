import React, { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthSpinner } from "../context/AuthContext";
import { ROLE_DASHBOARD } from "../config/routes";

interface PublicRouteProps {
  children: ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { sessionState, user } = useAuth();
  const location = useLocation();

  if (sessionState === "initializing") {
    return <AuthSpinner />;
  }

  if (sessionState === "authenticated" && user) {
    const next = new URLSearchParams(location.search).get("next");
    const isAdminPath = location.pathname.startsWith("/admin");
    const fallback =
      ROLE_DASHBOARD[user.role] ?? (isAdminPath ? "/admin/dashboard" : "/auth");
    const validNext =
      next &&
      next.startsWith("/") &&
      !next.startsWith("//") &&
      (user.role === "admin" || user.role === "super_admin"
        ? next.startsWith("/admin") || next.startsWith("/finance")
        : true)
        ? next
        : null;
    return <Navigate to={validNext ?? fallback} replace />;
  }

  return <>{children}</>;
};

export default PublicRoute;
