import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, MapPin, Package, Truck, AlertCircle } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { ordersApi } from "../../api";
import FrequentlyBoughtTogether from "../../components/product/FrequentlyBoughtTogether";

const STEPS = ["Address", "Review", "Confirm"];

export default function Checkout() {
  const { cart, summary, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step,    setStep]    = useState(0);
  const [placed,  setPlaced]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [order,   setOrder]   = useState(null);
  const [address, setAddress] = useState({
    name: user?.name || "", phone: "", street: "", city: "", state: "", pincode: "",
  });
  const [addrErrors, setAddrErrors] = useState({});

  if (cart.length === 0 && !placed) { navigate("/cart"); return null; }

  // Anchor product for "Frequently Bought Together" — first item in the cart
  const primaryProduct = cart[0];
  const primaryProductId = primaryProduct?.product_id;

  const validateAddress = () => {
    const e = {};
    if (!address.name.trim())    e.name    = "Name is required";
    if (!address.phone.trim() || !/^\d{10}$/.test(address.phone)) e.phone = "Valid 10-digit phone required";
    if (!address.street.trim())  e.street  = "Street address is required";
    if (!address.city.trim())    e.city    = "City is required";
    if (!address.state.trim())   e.state   = "State is required";
    if (!/^\d{6}$/.test(address.pincode)) e.pincode = "Valid 6-digit pincode required";
    setAddrErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await ordersApi.place({ address, payment_method: "COD" });
      setOrder(res.data?.order);
      setPlaced(true);
      clearCart();
    } catch (err) {
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (placed) return (
    <div className="page-container" style={{ paddingTop: "5rem", textAlign: "center" }}>
      <div style={{ width: 96, height: 96, borderRadius: "50%", background: "rgba(34,197,94,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
        <CheckCircle size={48} color="#22c55e" />
      </div>
      <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "2rem", fontWeight: 800, marginBottom: "0.75rem" }}>Order Placed! 🎉</h1>
      <p style={{ color: "#9ca3af", marginBottom: "0.5rem" }}>Order Number: <strong style={{ color: "#a855f7" }}>{order?.order_number || "ORD-DEMO"}</strong></p>
      <p style={{ color: "#6b7280", fontSize: "0.875rem", marginBottom: "2rem" }}>Pay ₹{(summary.total || 0).toLocaleString()} when your order arrives</p>
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
        <button onClick={() => navigate("/orders")} className="btn-primary">View My Orders</button>
        <button onClick={() => navigate("/")} className="btn-outline">Continue Shopping</button>
      </div>
    </div>
  );

  return (
    <div className="page-container" style={{ paddingTop: "1.5rem", paddingBottom: "3rem" }}>
      <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 700, marginBottom: "2rem" }}>Checkout</h1>

      {/* Steps indicator */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: "2.5rem" }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", flex: i < STEPS.length - 1 ? 1 : "none" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.85rem", background: i <= step ? "#9333ea" : "#1f2937", color: i <= step ? "white" : "#6b7280", transition: "all 0.3s" }}>
                {i < step ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: "0.75rem", color: i <= step ? "#a855f7" : "#6b7280", marginTop: "0.25rem", fontWeight: i <= step ? 600 : 400 }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: i < step ? "#9333ea" : "#1f2937", margin: "0 0.5rem 1.25rem", transition: "all 0.3s" }} />}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1.5rem", alignItems: "start" }}>
        <div>
          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.75rem", padding: "0.875rem 1rem", marginBottom: "1rem" }}>
              <AlertCircle size={16} color="#f87171" />
              <span style={{ color: "#f87171", fontSize: "0.875rem" }}>{error}</span>
            </div>
          )}

          {/* Step 0 — Address */}
          {step === 0 && (
            <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
                <MapPin size={18} color="#9333ea" />
                <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.1rem" }}>Delivery Address</h2>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                {[["Full Name", "name", "text", "1/-1"], ["Phone Number", "phone", "tel", "auto"], ["Street Address", "street", "text", "1/-1"], ["City", "city", "text", "auto"], ["State", "state", "text", "auto"], ["Pincode", "pincode", "text", "auto"]].map(([label, key, type, col]) => (
                  <div key={key} style={{ gridColumn: col }}>
                    <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>{label} *</label>
                    <input type={type} value={address[key]} onChange={(e) => { setAddress({ ...address, [key]: e.target.value }); setAddrErrors({ ...addrErrors, [key]: "" }); }}
                      placeholder={`Enter ${label.toLowerCase()}`}
                      className={`input-field ${addrErrors[key] ? "error" : ""}`} />
                    {addrErrors[key] && <p className="field-error"><AlertCircle size={12} />{addrErrors[key]}</p>}
                  </div>
                ))}
              </div>
              <button onClick={() => { if (validateAddress()) setStep(1); }} className="btn-primary" style={{ marginTop: "1.5rem", padding: "0.75rem 2rem" }}>
                Continue to Review →
              </button>
            </div>
          )}

          {/* Step 1 — Review */}
          {step === 1 && (
            <>
              <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
                  <Package size={18} color="#9333ea" />
                  <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.1rem" }}>Review Order</h2>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.25rem" }}>
                  {cart.map((item) => (
                    <div key={item.product_id} style={{ display: "flex", gap: "0.875rem", alignItems: "center", background: "#0f0f1a", borderRadius: "0.75rem", padding: "0.875rem" }}>
                      <div style={{ width: 56, height: 56, borderRadius: "0.5rem", background: "#1f2937", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ color: "#e5e7eb", fontSize: "0.875rem", fontWeight: 500 }}>{item.name}</p>
                        <p style={{ color: "#6b7280", fontSize: "0.78rem" }}>Qty: {item.quantity}</p>
                      </div>
                      <span style={{ fontWeight: 700, color: "white" }}>₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: "#0f0f1a", borderRadius: "0.75rem", padding: "1rem", marginBottom: "1.25rem" }}>
                  <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Delivering to:</p>
                  <p style={{ color: "white", fontSize: "0.875rem", fontWeight: 500 }}>{address.name} · {address.phone}</p>
                  <p style={{ color: "#9ca3af", fontSize: "0.82rem" }}>{address.street}, {address.city}, {address.state} - {address.pincode}</p>
                </div>
                <div style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "0.75rem", padding: "0.875rem", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <Truck size={18} color="#22c55e" />
                  <div>
                    <p style={{ color: "#22c55e", fontWeight: 600, fontSize: "0.85rem" }}>Cash on Delivery</p>
                    <p style={{ color: "#6b7280", fontSize: "0.78rem" }}>Pay when your order arrives</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <button onClick={() => setStep(0)} className="btn-outline" style={{ padding: "0.75rem 1.5rem" }}>← Back</button>
                  <button onClick={() => setStep(2)} className="btn-primary" style={{ padding: "0.75rem 2rem" }}>Confirm Order →</button>
                </div>
              </div>

              {/* ML-powered recommendation — anchored to first cart item */}
              {primaryProductId && (
                <FrequentlyBoughtTogether
                  primaryProductId={primaryProductId}
                  primaryProduct={primaryProduct}
                  topN={3}
                />
              )}
            </>
          )}

          {/* Step 2 — Confirm */}
          {step === 2 && (
            <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.1rem", marginBottom: "1rem" }}>Final Confirmation</h2>
              <div style={{ background: "rgba(147,51,234,0.08)", border: "1px solid rgba(147,51,234,0.2)", borderRadius: "0.75rem", padding: "1.25rem", marginBottom: "1.5rem" }}>
                <p style={{ color: "#a855f7", fontWeight: 600, marginBottom: "0.5rem" }}>📦 {cart.reduce((s,i)=>s+i.quantity,0)} items · ₹{(summary.total||0).toLocaleString()} · Cash on Delivery</p>
                <p style={{ color: "#9ca3af", fontSize: "0.82rem" }}>To: {address.name}, {address.city}, {address.pincode}</p>
              </div>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button onClick={() => setStep(1)} className="btn-outline" style={{ padding: "0.75rem 1.5rem" }}>← Back</button>
                <button onClick={handlePlaceOrder} disabled={loading} className="btn-orange" style={{ flex: 1, padding: "0.875rem", fontSize: "1rem", fontWeight: 700 }}>
                  {loading ? "Placing Order..." : `🎉 Place Order — ₹${(summary.total||0).toLocaleString()}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Price sidebar */}
        <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.25rem", border: "1px solid rgba(255,255,255,0.06)", position: "sticky", top: 80 }}>
          <h3 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1rem" }}>Price Details</h3>
          {cart.map((item) => (
            <div key={item.product_id} style={{ display: "flex", justifyContent: "space-between", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.5rem" }}>
              <span style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name} ×{item.quantity}</span>
              <span style={{ color: "white" }}>₹{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.08)", margin: "0.75rem 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", color: "#9ca3af", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
            <span>Delivery</span>
            <span style={{ color: summary.delivery_fee === 0 ? "#22c55e" : "white" }}>{summary.delivery_fee === 0 ? "FREE" : `₹${summary.delivery_fee}`}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.1rem", paddingTop: "0.5rem" }}>
            <span>Total</span><span>₹{(summary.total || 0).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
