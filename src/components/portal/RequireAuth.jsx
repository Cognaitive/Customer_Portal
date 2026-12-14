import { Navigate } from "react-router-dom";
import { useBoutiqueAuth } from "../../contexts/BoutiqueAuthContext";

export default function RequireAuth({ kind, children }) {
  const { session } = useBoutiqueAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (kind && session.kind !== kind) return <Navigate to="/login" replace />;
  return children;
}