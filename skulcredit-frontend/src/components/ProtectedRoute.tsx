import React, { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthSpinner, roleDashboard } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { sessionState, user } = useAuth();
  const location = useLocation();

  if (sessionState === "initializing") {
    return <AuthSpinner />;
  }

  if (sessionState === "unauthenticated") {
    const isAdminRoute = location.pathname.startsWith("/admin");
    const isCsRoute = location.pathname.startsWith("/cs");
    const isFinanceRoute = location.pathname.startsWith("/finance");
    const isSchoolRoute =
      location.pathname.startsWith("/school") ||
      location.pathname.startsWith("/funding-partner");
    const nextParam = `?next=${encodeURIComponent(location.pathname + location.search)}`;
    const loginPath = isAdminRoute
      ? `/admin/auth/login${nextParam}`
      : isCsRoute || isFinanceRoute
        ? `/auth/staff${nextParam}`
        : isSchoolRoute
          ? `/auth/school${nextParam}`
          : "/auth";
    return <Navigate to={loginPath} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    if (location.pathname.startsWith("/admin")) {
      const nextParam = `?next=${encodeURIComponent(location.pathname + location.search)}`;
      return <Navigate to={`/admin/auth/login${nextParam}`} replace />;
    }
    return <Navigate to={roleDashboard(user.role)} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
