/**
 * Route Guards
 * ─────────────
 * ProtectedRoute   — requires user login (redirects to /login)
 * SellerRoute      — requires seller login (redirects to /seller/login)
 * PublicOnlyRoute  — redirects logged-in users to home
 * SellerPublicRoute— redirects logged-in sellers to dashboard
 */

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// ── Spinner shown while auth state loads ─────────────────────
function Spinner() {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", minHeight: "100vh", background: "#0a0a0a", gap: "1rem",
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: "50%",
        border: "3px solid rgba(147,51,234,0.2)",
        borderTop: "3px solid #9333ea",
        animation: "spin 0.8s linear infinite",
      }} />
      <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>Loading...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Buyer: must be logged in ──────────────────────────────────
export function ProtectedRoute({ children }) {
  const { isLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }
  return children;
}

// ── Seller: must be logged in as seller ──────────────────────
export function SellerRoute({ children }) {
  const { isSellerLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;

  if (!isSellerLoggedIn) {
    return (
      <Navigate
        to="/seller/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }
  return children;
}

// ── Login page: redirect if already logged in ─────────────────
export function PublicOnlyRoute({ children }) {
  const { isLoggedIn } = useAuth();
  if (isLoggedIn) return <Navigate to="/" replace />;
  return children;
}

// ── Seller login: redirect if already logged in as seller ─────
export function SellerPublicRoute({ children }) {
  const { isSellerLoggedIn } = useAuth();
  if (isSellerLoggedIn) return <Navigate to="/seller/dashboard" replace />;
  return children;
}
