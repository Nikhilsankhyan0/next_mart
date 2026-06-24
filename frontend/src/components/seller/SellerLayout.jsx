import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, Plus, ShoppingBag, BarChart2, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  { path: "/seller/dashboard",   label: "Dashboard",        icon: <LayoutDashboard size={16}/> },
  { path: "/seller/orders",      label: "Orders",           icon: <ShoppingBag size={16}/> },
  { path: "/seller/products",    label: "Manage Products",  icon: <Package size={16}/> },
  { path: "/seller/add-product", label: "Add Product",      icon: <Plus size={16}/> },
  { path: "/seller/analytics",   label: "Analytics",        icon: <BarChart2 size={16}/> },
];

export default function SellerLayout({ children }) {
  const { seller, sellerLogout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => { await sellerLogout(); navigate("/seller/login"); };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0a" }}>
      {/* Sidebar */}
      <aside style={{ width: 240, background: "#0d0d1a", borderRight: "1px solid rgba(147,51,234,0.15)", display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
        {/* Header */}
        <div style={{ padding: "1.5rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <div style={{ width: 32, height: 32, background: "linear-gradient(135deg,#9333ea,#f97316)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne,sans-serif", fontWeight: 800, color: "white", fontSize: "0.9rem" }}>N</div>
            <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, color: "white" }}>NexMart</span>
          </Link>
          {seller && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", background: "rgba(147,51,234,0.1)", border: "1px solid rgba(147,51,234,0.2)", borderRadius: "0.625rem", padding: "0.625rem" }}>
              <div style={{ width: 32, height: 32, borderRadius: "0.5rem", background: "#9333ea", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "0.85rem", color: "white" }}>
                {seller.store_name?.[0] || "S"}
              </div>
              <div style={{ overflow: "hidden" }}>
                <p style={{ color: "white", fontSize: "0.78rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{seller.store_name}</p>
                <p style={{ color: "#6b7280", fontSize: "0.68rem" }}>Seller Account</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "1rem 0.75rem", overflowY: "auto" }}>
          {NAV.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 0.875rem", borderRadius: "0.625rem", textDecoration: "none", marginBottom: "0.25rem", transition: "all 0.2s", background: active ? "rgba(147,51,234,0.2)" : "transparent", color: active ? "#a855f7" : "#9ca3af", borderLeft: `3px solid ${active ? "#9333ea" : "transparent"}` }}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.625rem", fontSize: "0.85rem", fontWeight: active ? 600 : 400 }}>
                  {item.icon}{item.label}
                </span>
                {active && <ChevronRight size={13} />}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: "1rem 0.75rem", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <button onClick={handleLogout}
            style={{ display: "flex", alignItems: "center", gap: "0.625rem", width: "100%", padding: "0.75rem 0.875rem", background: "none", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "0.625rem", cursor: "pointer", color: "#f87171", fontSize: "0.85rem", transition: "all 0.2s" }}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflowX: "hidden" }}>{children}</main>
    </div>
  );
}
