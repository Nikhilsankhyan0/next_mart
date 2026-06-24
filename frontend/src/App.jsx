/**
 * NexMart — Main App Component
 * ─────────────────────────────
 * Sets up:
 *  1. AuthProvider  — manages user/seller login state
 *  2. CartProvider  — manages shopping cart
 *  3. ToastProvider — shows popup notifications
 *  4. BrowserRouter — client-side routing
 *  5. All routes    — buyer pages, seller pages, protected routes
 */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

// Context providers
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ToastProvider } from "./utils/toast";

// Route guards
import {
  ProtectedRoute,
  SellerRoute,
  PublicOnlyRoute,
  SellerPublicRoute,
} from "./components/common/RouteGuards";

// Layout components (always loaded)
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

// ── Lazy load all pages for faster initial load ───────────────
// This splits each page into its own JS chunk
const lazyPage = (importFn) => {
  const Component = lazy(importFn);
  return (props) => (
    <Suspense fallback={<PageLoader />}>
      <Component {...props} />
    </Suspense>
  );
};

// Buyer Pages
import Home from "./pages/buyer/Home";
const ProductListing = lazyPage(() => import("./pages/buyer/ProductListing"));
const ProductDetail  = lazyPage(() => import("./pages/buyer/ProductDetail"));
const Cart           = lazyPage(() => import("./pages/buyer/Cart"));
const Checkout       = lazyPage(() => import("./pages/buyer/Checkout"));
const Orders         = lazyPage(() => import("./pages/buyer/Orders"));
const Profile        = lazyPage(() => import("./pages/buyer/Profile"));
const Login          = lazyPage(() => import("./pages/buyer/Login"));
const Register       = lazyPage(() => import("./pages/buyer/Register"));
const ForgotPassword = lazyPage(() => import("./pages/buyer/ForgotPassword"));

// Seller Pages
const SellerLogin     = lazyPage(() => import("./pages/seller/SellerLogin"));
const SellerDashboard = lazyPage(() => import("./pages/seller/SellerDashboard"));
const AddProduct      = lazyPage(() => import("./pages/seller/AddProduct"));
const ManageProducts  = lazyPage(() => import("./pages/seller/ManageProducts"));
const SellerOrders    = lazyPage(() => import("./pages/seller/SellerOrders"));
const Analytics       = lazyPage(() => import("./pages/seller/Analytics"));

// ── Layout wrapper for buyer pages ───────────────────────────
// Adds navbar at top and footer at bottom
function BuyerLayout({ children }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}

// ── Loading spinner shown while lazy page is loading ──────────
function PageLoader() {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      minHeight: "60vh", background: "#0a0a0a", flexDirection: "column", gap: "1rem",
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        border: "3px solid rgba(147,51,234,0.2)",
        borderTop: "3px solid #9333ea",
        animation: "spin 0.8s linear infinite",
      }} />
      <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>Loading...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── 404 Not Found page ────────────────────────────────────────
function NotFound() {
  return (
    <BuyerLayout>
      <div style={{ textAlign: "center", padding: "6rem 0", color: "#6b7280" }}>
        <p style={{ fontSize: "5rem", marginBottom: "1rem" }}>🔍</p>
        <h2 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", color: "white", marginBottom: "0.75rem" }}>
          Page Not Found
        </h2>
        <p style={{ marginBottom: "2rem" }}>The page you're looking for doesn't exist.</p>
        <a href="/" className="btn-primary" style={{ textDecoration: "none" }}>← Back to Home</a>
      </div>
    </BuyerLayout>
  );
}

// ── Main App ──────────────────────────────────────────────────
export default function App() {
  return (
    // ToastProvider → shows notifications
    // AuthProvider → manages login state
    // CartProvider → manages cart state
    // BrowserRouter → enables navigation
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>

              {/* ── Public Buyer Routes ────────────────────────────── */}
              {/* Anyone can access these pages */}
              <Route path="/" element={<BuyerLayout><Home /></BuyerLayout>} />
              <Route path="/products" element={<BuyerLayout><ProductListing /></BuyerLayout>} />
              <Route path="/product/:id" element={<BuyerLayout><ProductDetail /></BuyerLayout>} />
              <Route path="/cart" element={<BuyerLayout><Cart /></BuyerLayout>} />

              {/* ── Auth Pages ─────────────────────────────────────── */}
              {/* PublicOnlyRoute: redirects to "/" if already logged in */}
              <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
              <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* ── Protected Buyer Routes ─────────────────────────── */}
              {/* ProtectedRoute: redirects to "/login" if not logged in */}
              <Route path="/checkout" element={<ProtectedRoute><BuyerLayout><Checkout /></BuyerLayout></ProtectedRoute>} />
              <Route path="/orders"   element={<ProtectedRoute><BuyerLayout><Orders /></BuyerLayout></ProtectedRoute>} />
              <Route path="/profile"  element={<ProtectedRoute><BuyerLayout><Profile /></BuyerLayout></ProtectedRoute>} />

              {/* ── Seller Auth ─────────────────────────────────────── */}
              {/* SellerPublicRoute: redirects to dashboard if already logged in as seller */}
              <Route path="/seller/login" element={<SellerPublicRoute><SellerLogin /></SellerPublicRoute>} />

              {/* ── Protected Seller Routes ─────────────────────────── */}
              {/* SellerRoute: redirects to "/seller/login" if not seller */}
              <Route path="/seller/dashboard"    element={<SellerRoute><SellerDashboard /></SellerRoute>} />
              <Route path="/seller/add-product"  element={<SellerRoute><AddProduct /></SellerRoute>} />
              <Route path="/seller/products"     element={<SellerRoute><ManageProducts /></SellerRoute>} />
              <Route path="/seller/orders"       element={<SellerRoute><SellerOrders /></SellerRoute>} />
              <Route path="/seller/analytics"    element={<SellerRoute><Analytics /></SellerRoute>} />

              {/* ── 404 Fallback ────────────────────────────────────── */}
              <Route path="*" element={<NotFound />} />

            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
