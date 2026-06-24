import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { useCart } from "../../context/CartContext";

const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || "http://localhost:5000/uploads";
function imgSrc(p) {
  if (!p.image) return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=120";
  return p.image.startsWith("http") ? p.image : `${UPLOAD_URL}/products/${p.image}`;
}

export default function Cart() {
  const { cart, summary, updateQty, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) return (
    <div className="page-container" style={{ paddingTop: "5rem", textAlign: "center" }}>
      <div style={{ fontSize: "5rem", marginBottom: "1rem" }}>🛒</div>
      <h2 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", marginBottom: "0.75rem" }}>Your cart is empty</h2>
      <p style={{ color: "#6b7280", marginBottom: "2rem" }}>Add items to get started</p>
      <Link to="/products" className="btn-primary" style={{ textDecoration: "none" }}>Browse Products</Link>
    </div>
  );

  return (
    <div className="page-container" style={{ paddingTop: "1.5rem", paddingBottom: "3rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 700 }}>
          Cart <span style={{ color: "#6b7280", fontSize: "1rem", fontWeight: 400 }}>({cart.reduce((s,i)=>s+i.quantity,0)} items)</span>
        </h1>
        <button onClick={clearCart} style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "none", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", padding: "0.4rem 0.75rem", color: "#f87171", cursor: "pointer", fontSize: "0.8rem" }}>
          <Trash2 size={13} /> Clear Cart
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "1.5rem", alignItems: "start" }}>
        {/* Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {cart.map((item) => (
            <div key={item.product_id} style={{ background: "#111827", borderRadius: "1rem", padding: "1.25rem", border: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: "1rem", alignItems: "center" }}>
              <Link to={`/product/${item.product_id}`}>
                <img src={imgSrc(item)} alt={item.name} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=120"; }}
                  style={{ width: 90, height: 90, objectFit: "cover", borderRadius: "0.625rem", border: "1px solid rgba(255,255,255,0.08)" }} />
              </Link>
              <div style={{ flex: 1 }}>
                <p style={{ color: "#6b7280", fontSize: "0.72rem", textTransform: "uppercase", marginBottom: "0.2rem" }}>{item.brand}</p>
                <Link to={`/product/${item.product_id}`} style={{ textDecoration: "none" }}>
                  <p style={{ color: "#e5e7eb", fontWeight: 500, fontSize: "0.9rem", marginBottom: "0.5rem" }}>{item.name}</p>
                </Link>
                <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.1rem" }}>₹{Number(item.price).toLocaleString()}</span>
                {item.original_price > item.price && (
                  <span style={{ color: "#6b7280", fontSize: "0.8rem", textDecoration: "line-through", marginLeft: "0.5rem" }}>₹{Number(item.original_price).toLocaleString()}</span>
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.75rem" }}>
                <button onClick={() => removeFromCart(item.product_id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#f87171" }}><Trash2 size={16} /></button>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid #374151", borderRadius: "0.5rem", overflow: "hidden" }}>
                  <button onClick={() => updateQty(item.product_id, item.quantity - 1)} style={{ width: 32, height: 32, background: "#1f2937", border: "none", cursor: "pointer", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}><Minus size={12} /></button>
                  <span style={{ width: 36, textAlign: "center", color: "white", fontWeight: 600 }}>{item.quantity}</span>
                  <button onClick={() => updateQty(item.product_id, item.quantity + 1)} style={{ width: 32, height: 32, background: "#1f2937", border: "none", cursor: "pointer", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}><Plus size={12} /></button>
                </div>
                <p style={{ color: "#9ca3af", fontSize: "0.78rem" }}>₹{(item.price * item.quantity).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{ position: "sticky", top: 80 }}>
          <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1rem" }}>
            <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.1rem", marginBottom: "1.25rem", paddingBottom: "0.75rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>Order Summary</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1rem" }}>
              {[
                ["Subtotal", `₹${(summary.subtotal || 0).toLocaleString()}`],
                summary.savings > 0 ? ["You save", `-₹${(summary.savings || 0).toLocaleString()}`, "#22c55e"] : null,
                ["Delivery", summary.delivery_fee === 0 ? "FREE" : `₹${summary.delivery_fee}`, summary.delivery_fee === 0 ? "#22c55e" : "white"],
              ].filter(Boolean).map(([label, val, color]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", color: color || "#9ca3af", fontSize: "0.85rem" }}>
                  <span>{label}</span><span style={{ color: color || "white" }}>{val}</span>
                </div>
              ))}
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 700 }}>Total</span>
                <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1.25rem" }}>₹{(summary.total || 0).toLocaleString()}</span>
              </div>
            </div>
            <button onClick={() => navigate("/checkout")} className="btn-orange" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.875rem", fontSize: "0.95rem" }}>
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
          <div style={{ background: "#111827", borderRadius: "1rem", padding: "1rem", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input placeholder="Promo code" style={{ flex: 1, background: "#0f0f1a", border: "1px solid #374151", borderRadius: "0.375rem", padding: "0.5rem 0.75rem", color: "white", fontSize: "0.82rem", outline: "none" }} />
              <button style={{ background: "#9333ea", color: "white", border: "none", borderRadius: "0.375rem", padding: "0.5rem 0.875rem", cursor: "pointer", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <Tag size={13} /> Apply
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
