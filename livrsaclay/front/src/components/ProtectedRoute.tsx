import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../types";
import { Loading } from "./Feedback";

export default function ProtectedRoute({ role, children }: { role: Role; children: ReactNode }) {
  const { user, loading, hasRole } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (!hasRole(role)) {
    return <p className="p-6 text-center text-slate-600">Accès refusé : cet espace est réservé au rôle {role.toLowerCase()}.</p>;
  }
  return <>{children}</>;
}
