import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, AlertCircle, CheckCircle } from "lucide-react";
import { authApi } from "../../api";

export default function ForgotPassword() {
  const [email,   setEmail]   = useState("");
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) { setError("Enter a valid email address"); return; }
    setLoading(true);
    setError("");
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a0a 70%)" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link to="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: 40, height: 40, background: "linear-gradient(135deg,#9333ea,#f97316)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "white" }}>N</div>
            <span style={{ fontFamily: "Syne,sans-serif", fontSize: "1.4rem", fontWeight: 800, color: "white" }}>NexMart</span>
          </Link>
        </div>

        <div style={{ background: "#111827", borderRadius: "1.25rem", padding: "2rem", border: "1px solid rgba(147,51,234,0.15)" }}>
          {sent ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(34,197,94,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.25rem" }}>
                <CheckCircle size={32} color="#22c55e" />
              </div>
              <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.25rem", marginBottom: "0.75rem" }}>Check Your Email</h2>
              <p style={{ color: "#9ca3af", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
                We sent a password reset link to <strong style={{ color: "#a855f7" }}>{email}</strong>
              </p>
              <div style={{ background: "rgba(147,51,234,0.08)", borderRadius: "0.75rem", padding: "1rem", border: "1px solid rgba(147,51,234,0.2)", marginBottom: "1.5rem" }}>
                <p style={{ color: "#9ca3af", fontSize: "0.78rem" }}>
                  🔗 <em>Demo reset link logged in backend console</em>
                </p>
              </div>
              <Link to="/login" className="btn-primary" style={{ textDecoration: "none" }}>Back to Login</Link>
            </div>
          ) : (
            <>
              <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>Reset Password</h1>
              <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Enter your email and we'll send a reset link.</p>
              {error && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", padding: "0.75rem", marginBottom: "1rem" }}>
                  <AlertCircle size={15} color="#f87171" />
                  <span style={{ color: "#f87171", fontSize: "0.85rem" }}>{error}</span>
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1.25rem" }}>
                  <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Email Address</label>
                  <div style={{ position: "relative" }}>
                    <Mail size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
                    <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }}
                      placeholder="your@email.com" className="input-field" style={{ paddingLeft: "2.5rem" }} />
                  </div>
                </div>
                <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", padding: "0.875rem" }}>
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
              <p style={{ textAlign: "center", marginTop: "1.25rem" }}>
                <Link to="/login" style={{ color: "#6b7280", fontSize: "0.875rem", textDecoration: "none" }}>← Back to Login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
