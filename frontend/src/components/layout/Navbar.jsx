import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, User, LogOut, Package, LayoutDashboard } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const CATEGORIES = ["Electronics","Fashion","Home & Kitchen","Books","Sports","Beauty","Toys"];

export default function Navbar() {
  const { cartCount }       = useCart();
  const { user, logout }    = useAuth();
  const navigate            = useNavigate();
  const [search, setSearch] = useState("");
  const [dropdown, setDropdown] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  const handleLogout = async () => {
    await logout();
    setDropdown(false);
    navigate("/");
  };

  return (
    <nav style={{ background:"#0d0d1a", borderBottom:"1px solid rgba(147,51,234,0.2)",
                  position:"sticky", top:0, zIndex:50 }}>
      <div className="page-container">
        {/* Main bar */}
        <div style={{ display:"flex", alignItems:"center", gap:"1rem", padding:"0.875rem 0" }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration:"none", display:"flex", alignItems:"center",
                                gap:"0.5rem", flexShrink:0 }}>
            <div style={{ width:36, height:36, background:"linear-gradient(135deg,#9333ea,#f97316)",
                          borderRadius:8, display:"flex", alignItems:"center",
                          justifyContent:"center", fontFamily:"Syne,sans-serif",
                          fontWeight:800, fontSize:"1rem", color:"white" }}>N</div>
            <span style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.25rem", fontWeight:800, color:"white" }}>NexMart</span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} style={{ flex:1, display:"flex", maxWidth:600 }}>
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, brands and more..."
              style={{ flex:1, background:"#1a1a2e", border:"1px solid #374151",
                       borderRight:"none", borderRadius:"0.5rem 0 0 0.5rem",
                       padding:"0.625rem 1rem", color:"white",
                       fontFamily:"DM Sans,sans-serif", fontSize:"0.875rem", outline:"none" }}
              onFocus={(e) => e.target.style.borderColor = "#9333ea"}
              onBlur={(e)  => e.target.style.borderColor = "#374151"} />
            <button type="submit"
              style={{ background:"#f97316", border:"none", borderRadius:"0 0.5rem 0.5rem 0",
                       padding:"0 1rem", cursor:"pointer", display:"flex", alignItems:"center" }}>
              <Search size={18} color="white" />
            </button>
          </form>

          {/* Actions */}
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
            {/* Cart */}
            <Link to="/cart"
              style={{ position:"relative", textDecoration:"none", padding:"0.5rem",
                       borderRadius:"0.5rem", display:"flex", alignItems:"center",
                       transition:"background 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(147,51,234,0.15)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
              <ShoppingCart size={22} color="#f1f1f1" />
              {cartCount > 0 && (
                <span style={{ position:"absolute", top:2, right:2, background:"#f97316",
                               borderRadius:"50%", width:18, height:18, fontSize:"0.7rem",
                               fontWeight:700, display:"flex", alignItems:"center",
                               justifyContent:"center", color:"white" }}>
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* User */}
            {user ? (
              <div style={{ position:"relative" }}>
                <button onClick={() => setDropdown(!dropdown)}
                  style={{ display:"flex", alignItems:"center", gap:"0.5rem",
                           background:"rgba(147,51,234,0.1)",
                           border:"1px solid rgba(147,51,234,0.3)",
                           borderRadius:"0.5rem", padding:"0.4rem 0.75rem",
                           cursor:"pointer", color:"white" }}>
                  <User size={16} color="#a855f7" />
                  <span style={{ fontSize:"0.8rem", fontFamily:"DM Sans,sans-serif" }}>
                    {user.name?.split(" ")[0]}
                  </span>
                </button>
                {dropdown && (
                  <div style={{ position:"absolute", right:0, top:"calc(100% + 8px)",
                                background:"#1a1a2e", border:"1px solid rgba(147,51,234,0.2)",
                                borderRadius:"0.75rem", padding:"0.5rem",
                                minWidth:180, zIndex:100,
                                boxShadow:"0 20px 60px rgba(0,0,0,0.5)" }}>
                    {[
                      ["/profile", <User size={15}/>, "Profile"],
                      ["/orders",  <Package size={15}/>, "My Orders"],
                    ].map(([to, icon, label]) => (
                      <Link key={to} to={to} onClick={() => setDropdown(false)}
                        style={{ display:"flex", alignItems:"center", gap:"0.75rem",
                                 padding:"0.625rem 0.75rem", color:"#d1d5db",
                                 textDecoration:"none", borderRadius:"0.5rem",
                                 fontSize:"0.875rem", transition:"background 0.15s" }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(147,51,234,0.15)"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                        {icon} {label}
                      </Link>
                    ))}
                    <hr style={{ border:"none", borderTop:"1px solid rgba(255,255,255,0.08)", margin:"0.5rem 0" }} />
                    <button onClick={handleLogout}
                      style={{ display:"flex", alignItems:"center", gap:"0.75rem",
                               padding:"0.625rem 0.75rem", color:"#f87171",
                               background:"none", border:"none", cursor:"pointer",
                               borderRadius:"0.5rem", fontSize:"0.875rem", width:"100%",
                               transition:"background 0.15s" }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.1)"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary"
                style={{ padding:"0.5rem 1rem", fontSize:"0.8rem", textDecoration:"none" }}>
                Login
              </Link>
            )}

            {/* Seller */}
            <Link to="/seller/login"
              style={{ display:"flex", alignItems:"center", gap:"0.4rem", textDecoration:"none",
                       color:"#a855f7", fontSize:"0.8rem", padding:"0.5rem 0.75rem",
                       border:"1px solid rgba(168,85,247,0.3)", borderRadius:"0.5rem",
                       transition:"all 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(147,51,234,0.15)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
              <LayoutDashboard size={14} /> Sell
            </Link>
          </div>
        </div>

        {/* Category bar */}
        <div style={{ display:"flex", gap:"0.25rem", paddingBottom:"0.625rem",
                      overflowX:"auto", scrollbarWidth:"none" }}>
          {CATEGORIES.map((cat) => (
            <Link key={cat} to={`/products?category=${encodeURIComponent(cat)}`}
              style={{ textDecoration:"none", color:"#9ca3af", fontSize:"0.8rem",
                       padding:"0.25rem 0.75rem", borderRadius:"2rem",
                       whiteSpace:"nowrap", transition:"all 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(147,51,234,0.2)"; e.currentTarget.style.color = "#a855f7"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#9ca3af"; }}>
              {cat}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
