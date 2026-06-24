import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Package, ChevronRight, Truck, CheckCircle, Clock, XCircle } from "lucide-react";
import { ordersApi } from "../../api";
import { TableSkeleton } from "../../components/common/Skeleton";

const STATUS = {
  delivered:  { color:"#22c55e", bg:"rgba(34,197,94,0.1)",   icon:<CheckCircle size={14}/> },
  shipped:    { color:"#3b82f6", bg:"rgba(59,130,246,0.1)",  icon:<Truck size={14}/> },
  processing: { color:"#f97316", bg:"rgba(249,115,22,0.1)",  icon:<Clock size={14}/> },
  placed:     { color:"#a855f7", bg:"rgba(147,51,234,0.1)",  icon:<Package size={14}/> },
  cancelled:  { color:"#ef4444", bg:"rgba(239,68,68,0.1)",   icon:<XCircle size={14}/> },
};

export default function Orders() {
  const navigate = useNavigate();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    ordersApi.getMyOrders()
      .then((res) => setOrders(res.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-container" style={{ paddingTop: "2rem" }}>
      <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 700, marginBottom: "2rem" }}>My Orders</h1>
      <TableSkeleton rows={4} />
    </div>
  );

  if (orders.length === 0) return (
    <div className="page-container" style={{ paddingTop: "4rem", textAlign: "center" }}>
      <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📦</div>
      <h2 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.5rem", marginBottom: "0.75rem" }}>No orders yet</h2>
      <p style={{ color: "#6b7280", marginBottom: "2rem" }}>Start shopping to see your orders here</p>
      <Link to="/products" className="btn-primary" style={{ textDecoration: "none" }}>Shop Now</Link>
    </div>
  );

  return (
    <div className="page-container" style={{ paddingTop: "1.5rem", paddingBottom: "3rem" }}>
      <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 700, marginBottom: "2rem" }}>My Orders</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {orders.map((order) => {
          const statusKey = (order.status || "placed").toLowerCase();
          const s         = STATUS[statusKey] || STATUS.placed;
          const isOpen    = expanded === order.id;
          return (
            <div key={order.id} style={{ background: "#111827", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
              <div style={{ padding: "1.25rem", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
                onClick={() => setExpanded(isOpen ? null : order.id)}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ width: 42, height: 42, borderRadius: "0.625rem", background: "rgba(147,51,234,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Package size={18} color="#9333ea" />
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, color: "white", fontSize: "0.9rem" }}>{order.order_number}</p>
                    <p style={{ color: "#6b7280", fontSize: "0.78rem" }}>{order.placed_at?.slice(0, 10)} · {order.items?.length || 0} item(s)</p>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", background: s.bg, color: s.color, padding: "0.3rem 0.75rem", borderRadius: "2rem", fontSize: "0.78rem", fontWeight: 600 }}>
                    {s.icon}{order.status}
                  </span>
                  <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 700 }}>₹{Number(order.total).toLocaleString()}</span>
                  <ChevronRight size={16} color="#6b7280" style={{ transform: isOpen ? "rotate(90deg)" : "none", transition: "transform 0.2s" }} />
                </div>
              </div>
              {isOpen && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "1.25rem" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1rem" }}>
                    {(order.items || []).map((item, i) => (
                      <div key={i} style={{ display: "flex", gap: "0.875rem", alignItems: "center" }}>
                        <div style={{ width: 48, height: 48, background: "#1f2937", borderRadius: "0.5rem", flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <p style={{ color: "#e5e7eb", fontSize: "0.875rem", fontWeight: 500 }}>{item.name}</p>
                          <p style={{ color: "#6b7280", fontSize: "0.78rem" }}>Qty: {item.quantity}</p>
                        </div>
                        <span style={{ color: "white", fontWeight: 600 }}>₹{Number(item.price).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1rem" }}>
                    <button onClick={() => navigate("/products")} className="btn-outline" style={{ fontSize: "0.82rem", padding: "0.5rem 1rem" }}>Buy Again</button>
                    {["placed","confirmed"].includes(statusKey) && (
                      <button onClick={async () => { await ordersApi.cancel(order.id); setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: "cancelled" } : o)); }}
                        style={{ fontSize: "0.82rem", padding: "0.5rem 1rem", background: "none", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.5rem", color: "#f87171", cursor: "pointer" }}>
                        Cancel Order
                      </button>
                    )}
                    <div style={{ marginLeft: "auto", textAlign: "right" }}>
                      <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>Payment</p>
                      <p style={{ color: "white", fontSize: "0.82rem", fontWeight: 500 }}>{order.payment_method}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
