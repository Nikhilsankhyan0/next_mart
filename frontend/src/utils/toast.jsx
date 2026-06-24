/**
 * Toast Notification System
 * ──────────────────────────
 * Usage:
 *   import { useToast, ToastContainer } from "@/utils/toast";
 *   const { showToast } = useToast();
 *   showToast("Added to cart!", "success");
 */

import { useState, useCallback, createContext, useContext } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle size={18} color="#22c55e" />,
  error:   <XCircle    size={18} color="#ef4444" />,
  warning: <AlertTriangle size={18} color="#f97316" />,
  info:    <Info       size={18} color="#3b82f6" />,
};

const BORDER = {
  success: "rgba(34,197,94,0.3)",
  error:   "rgba(239,68,68,0.3)",
  warning: "rgba(249,115,22,0.3)",
  info:    "rgba(59,130,246,0.3)",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", duration = 3000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  }, []);

  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast container */}
      <div style={{ position:"fixed", bottom:"1.5rem", right:"1.5rem", zIndex:9999,
                    display:"flex", flexDirection:"column", gap:"0.625rem" }}>
        {toasts.map((toast) => (
          <div key={toast.id}
            style={{
              background: "#1f2937",
              border: `1px solid ${BORDER[toast.type] || BORDER.info}`,
              borderRadius: "0.75rem",
              padding: "0.875rem 1.25rem",
              display: "flex", alignItems: "center", gap: "0.75rem",
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              animation: "slideUp 0.3s ease",
              maxWidth: 360, minWidth: 240,
            }}>
            {ICONS[toast.type] || ICONS.info}
            <span style={{ flex:1, color:"#e5e7eb", fontSize:"0.875rem" }}>{toast.message}</span>
            <button onClick={() => dismiss(toast.id)}
              style={{ background:"none", border:"none", cursor:"pointer", color:"#6b7280",
                       padding:"0.125rem", display:"flex" }}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be inside ToastProvider");
  return ctx;
};
