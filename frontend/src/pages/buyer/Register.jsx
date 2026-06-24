/**
 * Register Page — FIXED
 * ─────────────────────
 * Fix: Moved Field component OUTSIDE the parent component
 *      so it doesn't remount on every keystroke (was causing
 *      the "lose focus after each character" bug)
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// ── Input field component — MUST be outside Register() ────────
// Defining this inside Register() causes it to recreate on every
// keystroke, which unmounts and remounts the <input>, losing focus.
function InputField({ label, name, type, placeholder, icon: Icon, value, onChange, error, showToggle, showPw, onToggle }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <Icon size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="off"
          style={{
            width: "100%",
            background: "#0f0f1a",
            border: `1px solid ${error ? "#ef4444" : "#374151"}`,
            borderRadius: "0.625rem",
            padding: showToggle ? "0.75rem 2.5rem" : "0.75rem 1rem",
            paddingLeft: "2.5rem",
            color: "white",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "0.875rem",
            outline: "none",
            transition: "border-color 0.2s",
          }}
          onFocus={(e) => (e.target.style.borderColor = "#9333ea")}
          onBlur={(e) => (e.target.style.borderColor = error ? "#ef4444" : "#374151")}
        />
        {showToggle && (
          <button
            type="button"
            onClick={onToggle}
            style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#6b7280" }}
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && (
        <p style={{ color: "#f87171", fontSize: "0.78rem", marginTop: "0.25rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <AlertCircle size={12} />{error}
        </p>
      )}
    </div>
  );
}

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [phone,   setPhone]   = useState("");
  const [password,setPassword]= useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw,  setShowPw]  = useState(false);
  const [errors,  setErrors]  = useState({});
  const [apiErr,  setApiErr]  = useState("");

  const validate = () => {
    const e = {};
    if (!name.trim() || name.trim().length < 2)
      e.name = "Name must be at least 2 characters";
    if (!email || !/\S+@\S+\.\S+/.test(email))
      e.email = "Enter a valid email address";
    if (phone && !/^\d{10}$/.test(phone))
      e.phone = "Enter a valid 10-digit phone number";
    if (!password || password.length < 6)
      e.password = "Password must be at least 6 characters";
    if (password !== confirm)
      e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiErr("");
    if (!validate()) return;
    const result = await register({ name, email, phone, password });
    if (result.success) {
      navigate("/");
    } else {
      setApiErr(result.error || "Registration failed. Please try again.");
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "2rem",
      background: "radial-gradient(ellipse at center, #1a0a2e 0%, #0a0a0a 70%)",
    }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link to="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: 40, height: 40, background: "linear-gradient(135deg,#9333ea,#f97316)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "white" }}>N</div>
            <span style={{ fontFamily: "Syne,sans-serif", fontSize: "1.4rem", fontWeight: 800, color: "white" }}>NexMart</span>
          </Link>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, color: "white", marginTop: "1.5rem", marginBottom: "0.5rem" }}>Create Account</h1>
          <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Join millions of shoppers on NexMart</p>
        </div>

        {/* Card */}
        <div style={{ background: "#111827", borderRadius: "1.25rem", padding: "2rem", border: "1px solid rgba(147,51,234,0.15)", boxShadow: "0 25px 80px rgba(0,0,0,0.5)" }}>
          {apiErr && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", padding: "0.75rem 1rem", marginBottom: "1.25rem" }}>
              <AlertCircle size={16} color="#f87171" />
              <span style={{ color: "#f87171", fontSize: "0.85rem" }}>{apiErr}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <InputField
              label="Full Name *" name="name" type="text"
              placeholder="Ravi Kumar" icon={User}
              value={name} onChange={(e) => { setName(e.target.value); setErrors({ ...errors, name: "" }); }}
              error={errors.name}
            />
            <InputField
              label="Email *" name="email" type="email"
              placeholder="your@email.com" icon={Mail}
              value={email} onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: "" }); }}
              error={errors.email}
            />
            <InputField
              label="Phone (optional)" name="phone" type="tel"
              placeholder="9876543210" icon={Phone}
              value={phone} onChange={(e) => { setPhone(e.target.value); setErrors({ ...errors, phone: "" }); }}
              error={errors.phone}
            />
            <InputField
              label="Password *" name="password" type={showPw ? "text" : "password"}
              placeholder="Min 6 characters" icon={Lock}
              value={password} onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: "" }); }}
              error={errors.password} showToggle showPw={showPw} onToggle={() => setShowPw(!showPw)}
            />
            <InputField
              label="Confirm Password *" name="confirm" type={showPw ? "text" : "password"}
              placeholder="Repeat password" icon={Lock}
              value={confirm} onChange={(e) => { setConfirm(e.target.value); setErrors({ ...errors, confirm: "" }); }}
              error={errors.confirm} showToggle showPw={showPw} onToggle={() => setShowPw(!showPw)}
            />

            <button type="submit" disabled={loading}
              style={{ width: "100%", padding: "0.875rem", fontSize: "0.95rem", marginTop: "0.5rem", background: loading ? "#4b5563" : "#9333ea", color: "white", border: "none", borderRadius: "0.5rem", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", transition: "background 0.2s" }}>
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "1.5rem", color: "#6b7280", fontSize: "0.875rem" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#a855f7", textDecoration: "none", fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
