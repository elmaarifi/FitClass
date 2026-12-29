import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import type { UserRole } from "../types";
import { ForbiddenPage } from "../pages/ForbiddenPage";

export function RequireRole({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { token, member } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!member || !roles.includes(member.role)) {
    return <ForbiddenPage />;
  }

  return <>{children}</>;
}
