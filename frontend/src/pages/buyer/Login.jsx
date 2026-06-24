/**
 * Login Page — FIXED
 * ───────────────────
 * Fix: Each input is now a direct <input> element, not wrapped
 * in an inline component, preventing focus-loss on every keystroke.
 */

import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [email,   setEmail]   = useState("");
  const [password,setPassword]= useState("");
  const [showPw,  setShowPw]  = useState(false);
  const [errors,  setErrors]  = useState({});
  const [apiErr,  setApiErr]  = useState("");

  const validate = () => {
    const e = {};
    if (!email)                         e.email    = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email  = "Enter a valid email";
    if (!password)                      e.password = "Password is required";
    else if (password.length < 6)       e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiErr("");
    if (!validate()) return;
    const result = await login(email, password);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setApiErr(result.error || "Login failed. Please check your credentials.");
    }
  };

  const inputStyle = (hasError) => ({
    width: "100%",
    background: "#0f0f1a",
    border: `1px solid ${hasError ? "#ef4444" : "#374151"}`,
    borderRadius: "0.625rem",
    padding: "0.75rem 1rem 0.75rem 2.5rem",
    color: "white",
    fontFamily: "DM Sans, sans-serif",
    fontSize: "0.875rem",
    outline: "none",
    transition: "border-color 0.2s",
  });

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "2rem",
      background: "radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a0a 70%)",
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link to="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: 42, height: 42, background: "linear-gradient(135deg,#9333ea,#f97316)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: "1.2rem", color: "white" }}>N</div>
            <span style={{ fontFamily: "Syne,sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "white" }}>NexMart</span>
          </Link>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, color: "white", marginTop: "1.5rem", marginBottom: "0.5rem" }}>Welcome back</h1>
          <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Sign in to your NexMart account</p>
        </div>

        {/* Card */}
        <div style={{ background: "#111827", borderRadius: "1.25rem", padding: "2rem", border: "1px solid rgba(147,51,234,0.15)", boxShadow: "0 25px 80px rgba(0,0,0,0.5)" }}>
          {/* API error */}
          {apiErr && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", padding: "0.75rem 1rem", marginBottom: "1.25rem" }}>
              <AlertCircle size={16} color="#f87171" />
              <span style={{ color: "#f87171", fontSize: "0.85rem" }}>{apiErr}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Email field */}
            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: "" }); }}
                  placeholder="your@email.com"
                  style={inputStyle(errors.email)}
                  onFocus={(e) => (e.target.style.borderColor = "#9333ea")}
                  onBlur={(e) => (e.target.style.borderColor = errors.email ? "#ef4444" : "#374151")}
                />
              </div>
              {errors.email && (
                <p style={{ color: "#f87171", fontSize: "0.78rem", marginTop: "0.25rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                  <AlertCircle size={12} />{errors.email}
                </p>
              )}
            </div>

            {/* Password field */}
            <div style={{ marginBottom: "0.75rem" }}>
              <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: "" }); }}
                  placeholder="Enter your password"
                  style={{ ...inputStyle(errors.password), paddingRight: "2.5rem" }}
                  onFocus={(e) => (e.target.style.borderColor = "#9333ea")}
                  onBlur={(e) => (e.target.style.borderColor = errors.password ? "#ef4444" : "#374151")}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#6b7280" }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p style={{ color: "#f87171", fontSize: "0.78rem", marginTop: "0.25rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                  <AlertCircle size={12} />{errors.password}
                </p>
              )}
            </div>

            {/* Forgot password */}
            <div style={{ textAlign: "right", marginBottom: "1.5rem" }}>
              <Link to="/forgot-password" style={{ color: "#a855f7", fontSize: "0.8rem", textDecoration: "none" }}>
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", padding: "0.875rem", fontSize: "0.95rem", background: loading ? "#4b5563" : "#9333ea", color: "white", border: "none", borderRadius: "0.5rem", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", transition: "background 0.2s" }}
              onMouseEnter={(e) => { if (!loading) e.target.style.background = "#7c3aed"; }}
              onMouseLeave={(e) => { if (!loading) e.target.style.background = "#9333ea"; }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Register link */}
          <p style={{ textAlign: "center", marginTop: "1.5rem", color: "#6b7280", fontSize: "0.875rem" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "#a855f7", textDecoration: "none", fontWeight: 500 }}>
              Register free
            </Link>
          </p>

          {/* Demo hint */}
          <div style={{ marginTop: "1.25rem", padding: "0.875rem", background: "rgba(147,51,234,0.08)", borderRadius: "0.75rem", border: "1px solid rgba(147,51,234,0.15)" }}>
            <p style={{ color: "#9ca3af", fontSize: "0.75rem", textAlign: "center" }}>
              💡 Demo: Register first at <Link to="/register" style={{ color: "#a855f7" }}>/register</Link> with any email + password (min 6 chars)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
