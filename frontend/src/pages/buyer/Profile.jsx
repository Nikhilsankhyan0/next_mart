import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Package, MapPin, Shield, LogOut, Edit3, Save, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../api";

const TABS = [
  { id: "profile",  label: "Profile",   icon: <User size={15}/> },
  { id: "orders",   label: "Orders",    icon: <Package size={15}/> },
  { id: "address",  label: "Addresses", icon: <MapPin size={15}/> },
  { id: "security", label: "Security",  icon: <Shield size={15}/> },
];

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [tab,     setTab]     = useState("profile");
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [form,    setForm]    = useState({ name: user?.name || "", phone: user?.phone || "" });

  const handleSave = async () => {
    setSaving(true);
    try {
      await authApi.updateProfile(form);
      await refreshUser();
      setEditing(false);
      setSaveMsg("Profile updated!");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err) {
      setSaveMsg(err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => { await logout(); navigate("/"); };

  return (
    <div className="page-container" style={{ paddingTop: "1.5rem", paddingBottom: "3rem" }}>
      <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 700, marginBottom: "2rem" }}>My Account</h1>
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "1.5rem" }}>

        {/* Sidebar */}
        <div>
          <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1rem", textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#9333ea,#f97316)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 0.875rem", fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: "1.5rem" }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <p style={{ fontWeight: 600, color: "white", marginBottom: "0.25rem" }}>{user?.name}</p>
            <p style={{ color: "#6b7280", fontSize: "0.78rem" }}>{user?.email}</p>
          </div>
          <div style={{ background: "#111827", borderRadius: "1rem", overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)" }}>
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{ display: "flex", alignItems: "center", gap: "0.75rem", width: "100%", padding: "0.875rem 1.25rem", border: "none", cursor: "pointer", textAlign: "left", fontSize: "0.85rem", transition: "all 0.15s", background: tab===t.id ? "rgba(147,51,234,0.15)" : "transparent", color: tab===t.id ? "#a855f7" : "#9ca3af", borderLeft: `3px solid ${tab===t.id ? "#9333ea" : "transparent"}` }}>
                {t.icon} {t.label}
              </button>
            ))}
            <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.06)" }} />
            <button onClick={handleLogout}
              style={{ display: "flex", alignItems: "center", gap: "0.75rem", width: "100%", padding: "0.875rem 1.25rem", border: "none", cursor: "pointer", background: "transparent", color: "#f87171", fontSize: "0.85rem" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.75rem", border: "1px solid rgba(255,255,255,0.06)" }}>
          {saveMsg && (
            <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "0.5rem", padding: "0.75rem 1rem", marginBottom: "1rem", color: "#22c55e", fontSize: "0.85rem" }}>
              ✓ {saveMsg}
            </div>
          )}

          {tab === "profile" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.2rem" }}>Personal Info</h2>
                <button onClick={() => editing ? handleSave() : setEditing(true)}
                  style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: editing ? "rgba(34,197,94,0.1)" : "rgba(147,51,234,0.1)", border: `1px solid ${editing ? "rgba(34,197,94,0.3)" : "rgba(147,51,234,0.3)"}`, borderRadius: "0.5rem", padding: "0.4rem 0.875rem", cursor: "pointer", color: editing ? "#22c55e" : "#a855f7", fontSize: "0.82rem" }}>
                  {editing ? <><Save size={14}/>{saving ? "Saving..." : "Save"}</> : <><Edit3 size={14}/>Edit</>}
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
                {[["Full Name", "name"], ["Phone", "phone"]].map(([label, key]) => (
                  <div key={key} style={{ gridColumn: key === "email" ? "1/-1" : "auto" }}>
                    <label style={{ display: "block", color: "#6b7280", fontSize: "0.78rem", marginBottom: "0.4rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
                    {editing
                      ? <input value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input-field" />
                      : <p style={{ color: "white", fontSize: "0.9rem", padding: "0.75rem", background: "#0f0f1a", borderRadius: "0.5rem" }}>{user?.[key] || "—"}</p>}
                  </div>
                ))}
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={{ display: "block", color: "#6b7280", fontSize: "0.78rem", marginBottom: "0.4rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>Email</label>
                  <p style={{ color: "white", fontSize: "0.9rem", padding: "0.75rem", background: "#0f0f1a", borderRadius: "0.5rem" }}>{user?.email}</p>
                </div>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div>
              <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.2rem", marginBottom: "1.25rem" }}>My Orders</h2>
              <button onClick={() => navigate("/orders")} className="btn-primary">View All Orders</button>
            </div>
          )}

          {tab === "address" && (
            <div>
              <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.2rem", marginBottom: "1.5rem" }}>Saved Addresses</h2>
              <div style={{ background: "#0f0f1a", borderRadius: "0.75rem", padding: "1.25rem", border: "1px solid rgba(147,51,234,0.2)", marginBottom: "1rem" }}>
                <span style={{ background: "rgba(147,51,234,0.2)", color: "#a855f7", fontSize: "0.7rem", fontWeight: 600, padding: "0.15rem 0.5rem", borderRadius: "0.25rem", display: "inline-block", marginBottom: "0.5rem" }}>HOME</span>
                <p style={{ color: "white", fontWeight: 500, marginBottom: "0.25rem" }}>{user?.name}</p>
                <p style={{ color: "#9ca3af", fontSize: "0.85rem" }}>Add your delivery address from checkout</p>
              </div>
              <button style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(147,51,234,0.1)", border: "1px dashed rgba(147,51,234,0.4)", borderRadius: "0.75rem", padding: "0.875rem 1.25rem", color: "#a855f7", cursor: "pointer", fontSize: "0.85rem", width: "100%" }}>
                + Add New Address
              </button>
            </div>
          )}

          {tab === "security" && (
            <div>
              <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.2rem", marginBottom: "1.5rem" }}>Security</h2>
              <div style={{ background: "#0f0f1a", borderRadius: "0.75rem", padding: "1.25rem", marginBottom: "1rem" }}>
                <p style={{ color: "white", fontWeight: 500, marginBottom: "0.25rem" }}>Password</p>
                <p style={{ color: "#6b7280", fontSize: "0.82rem", marginBottom: "0.875rem" }}>Change your account password</p>
                <button className="btn-outline" style={{ fontSize: "0.82rem", padding: "0.4rem 1rem" }}>Change Password</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
