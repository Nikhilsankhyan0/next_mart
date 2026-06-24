import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Store, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function SellerLogin() {
  const { sellerLogin, loading } = useAuth();
  const navigate = useNavigate();
  const [form,   setForm]   = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error,  setError]  = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) { setError("Email and password are required"); return; }
    const result = await sellerLogin(form.email, form.password);
    if (result.success) navigate("/seller/dashboard");
    else setError(result.error || "Login failed. Check your credentials.");
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
      {/* Left: branding */}
      <div style={{ background: "linear-gradient(135deg,#0d0d1a,#1a0a2e,#0d0d1a)", padding: "3rem", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "3rem" }}>
          <div style={{ width: 40, height: 40, background: "linear-gradient(135deg,#9333ea,#f97316)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne,sans-serif", fontWeight: 800, color: "white" }}>N</div>
          <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: "1.25rem", color: "white" }}>NexMart</span>
        </Link>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(147,51,234,0.15)", border: "1px solid rgba(147,51,234,0.3)", borderRadius: "2rem", padding: "0.35rem 0.875rem", marginBottom: "1.5rem", width: "fit-content" }}>
          <Store size={14} color="#a855f7" />
          <span style={{ fontSize: "0.78rem", color: "#a855f7", fontWeight: 500 }}>Seller Portal</span>
        </div>
        <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "2.5rem", fontWeight: 800, lineHeight: 1.2, marginBottom: "1rem", color: "white" }}>
          Start selling on<br />
          <span style={{ background: "linear-gradient(90deg,#9333ea,#f97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>NexMart</span>
        </h1>
        <p style={{ color: "#9ca3af", lineHeight: 1.7, marginBottom: "2rem" }}>Join thousands of sellers reaching millions of customers across India.</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          {[["₹5Cr+","Monthly GMV"],["50K+","Active Sellers"],["3.5%","Avg Commission"],["2Cr+","Products Listed"]].map(([val, label]) => (
            <div key={label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "0.875rem", padding: "1rem" }}>
              <p style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.2rem", color: "white" }}>{val}</p>
              <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: form */}
      <div style={{ background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <h2 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.5rem", color: "white" }}>Seller Login</h2>
          <p style={{ color: "#6b7280", marginBottom: "2rem" }}>Access your seller dashboard</p>
          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", padding: "0.75rem", marginBottom: "1.25rem" }}>
              <AlertCircle size={15} color="#f87171" />
              <span style={{ color: "#f87171", fontSize: "0.85rem" }}>{error}</span>
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Email</label>
              <div style={{ position: "relative" }}>
                <Mail size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="seller@store.com" className="input-field" style={{ paddingLeft: "2.5rem" }} />
              </div>
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
                <input type={showPw ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" className="input-field" style={{ paddingLeft: "2.5rem", paddingRight: "2.5rem" }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#6b7280" }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", padding: "0.875rem", fontSize: "0.95rem" }}>
              {loading ? "Logging in..." : "Login to Dashboard"}
            </button>
          </form>
          <div style={{ marginTop: "1.25rem", padding: "0.875rem", background: "rgba(147,51,234,0.08)", borderRadius: "0.75rem", border: "1px solid rgba(147,51,234,0.15)" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.75rem", textAlign: "center" }}>
              💡 Demo: Register as seller at <Link to="/seller/login" style={{ color: "#a855f7" }}>/seller/login</Link> with any email
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
