/**
 * Manage Products, Seller Orders, Analytics
 * Three seller pages in one file for brevity
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Edit, Trash2, Plus, Eye, AlertTriangle } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import SellerLayout from "../../components/seller/SellerLayout";
import { productsApi, ordersApi, analyticsApi } from "../../api";
import { TableSkeleton } from "../../components/common/Skeleton";

const STATUS_COLORS = { delivered:"#22c55e", shipped:"#3b82f6", processing:"#f97316", placed:"#a855f7", cancelled:"#ef4444" };
const PIE_COLORS    = ["#9333ea","#f97316","#3b82f6","#22c55e","#ec4899"];
const TT_STYLE      = { background:"#1f2937", border:"1px solid rgba(147,51,234,0.3)", borderRadius:"0.5rem", color:"white", fontSize:"0.78rem" };

// ── MANAGE PRODUCTS ───────────────────────────────────────────
export function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");

  useEffect(() => {
    productsApi.getMyProducts({ limit: 50 })
      .then((res) => setProducts(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await productsApi.delete(id);
    setProducts((prev) => prev.filter((p) => (p.product_id || p.id) !== id));
  };

  const filtered = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SellerLayout>
      <div style={{ padding: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Manage Products</h1>
            <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>{products.length} products in your store</p>
          </div>
          <Link to="/seller/add-product" className="btn-primary" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <Plus size={16} /> Add Product
          </Link>
        </div>

        {/* Search */}
        <div style={{ background: "#111827", borderRadius: "1rem", padding: "1rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1.5rem" }}>
          <div style={{ position: "relative", maxWidth: 400 }}>
            <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..."
              style={{ width: "100%", background: "#0f0f1a", border: "1px solid #374151", borderRadius: "0.5rem", padding: "0.6rem 1rem 0.6rem 2.25rem", color: "white", fontSize: "0.85rem", outline: "none" }} />
          </div>
        </div>

        {/* Table */}
        <div style={{ background: "#111827", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
          {loading ? <div style={{ padding: "1.5rem" }}><TableSkeleton rows={5} /></div> : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#0f0f1a" }}>
                    {["Product","Category","Price","Stock","Status","Actions"].map((h) => (
                      <th key={h} style={{ padding: "0.875rem 1rem", textAlign: "left", color: "#6b7280", fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => {
                    const pid = p.product_id || p.id;
                    return (
                      <tr key={pid} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                        <td style={{ padding: "0.875rem 1rem" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                            <div style={{ width: 44, height: 44, background: "#1f2937", borderRadius: "0.5rem", flexShrink: 0 }} />
                            <div>
                              <p style={{ color: "#e5e7eb", fontSize: "0.82rem", fontWeight: 500, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</p>
                              <p style={{ color: "#6b7280", fontSize: "0.72rem" }}>{p.brand}</p>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "0.875rem 1rem" }}>
                          <span style={{ background: "rgba(147,51,234,0.1)", color: "#a855f7", fontSize: "0.72rem", padding: "0.2rem 0.5rem", borderRadius: "0.375rem" }}>{p.category_name || "—"}</span>
                        </td>
                        <td style={{ padding: "0.875rem 1rem" }}>
                          <p style={{ color: "white", fontSize: "0.82rem", fontWeight: 600 }}>₹{Number(p.price).toLocaleString()}</p>
                          {p.original_price > p.price && <p style={{ color: "#6b7280", fontSize: "0.72rem", textDecoration: "line-through" }}>₹{Number(p.original_price).toLocaleString()}</p>}
                        </td>
                        <td style={{ padding: "0.875rem 1rem" }}>
                          <span style={{ color: p.stock === 0 ? "#ef4444" : p.stock < 10 ? "#f97316" : "#9ca3af", fontSize: "0.82rem" }}>{p.stock}</span>
                        </td>
                        <td style={{ padding: "0.875rem 1rem" }}>
                          <span style={{ background: p.is_active ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", color: p.is_active ? "#22c55e" : "#f87171", fontSize: "0.72rem", fontWeight: 600, padding: "0.25rem 0.625rem", borderRadius: "2rem" }}>
                            {p.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ padding: "0.875rem 1rem" }}>
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <Link to={`/product/${pid}`} style={{ width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: "0.375rem", color: "#60a5fa", textDecoration: "none" }}><Eye size={13} /></Link>
                            <button onClick={() => handleDelete(pid)} style={{ width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "0.375rem", color: "#f87171", cursor: "pointer" }}><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length === 0 && <div style={{ padding: "3rem", textAlign: "center", color: "#6b7280" }}>No products found</div>}
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}

// ── SELLER ORDERS ─────────────────────────────────────────────
export function SellerOrders() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("All");

  useEffect(() => {
    ordersApi.getSellerOrders()
      .then((res) => setOrders(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === "All" ? orders : orders.filter((o) => o.status?.toLowerCase() === filter.toLowerCase());

  return (
    <SellerLayout>
      <div style={{ padding: "2rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Orders</h1>
          <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Manage and fulfil your orders</p>
        </div>

        {/* Filter pills */}
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          {["All","placed","processing","shipped","delivered","cancelled"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: "0.45rem 0.875rem", borderRadius: "0.5rem", border: "none", cursor: "pointer", fontSize: "0.78rem", fontWeight: 500, textTransform: "capitalize", background: filter === f ? "#9333ea" : "#111827", color: filter === f ? "white" : "#9ca3af", transition: "all 0.2s" }}>
              {f}
            </button>
          ))}
        </div>

        <div style={{ background: "#111827", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
          {loading ? <div style={{ padding: "1.5rem" }}><TableSkeleton rows={5} /></div> : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#0f0f1a" }}>
                    {["Order","Customer","Items","Revenue","Status","Date"].map((h) => (
                      <th key={h} style={{ padding: "0.875rem 1rem", textAlign: "left", color: "#6b7280", fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => {
                    const sc = STATUS_COLORS[o.status?.toLowerCase()] || "#6b7280";
                    return (
                      <tr key={o.id} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                        <td style={{ padding: "0.875rem 1rem", color: "#a855f7", fontSize: "0.82rem", fontWeight: 600 }}>{o.order_number}</td>
                        <td style={{ padding: "0.875rem 1rem", color: "#d1d5db", fontSize: "0.82rem" }}>{o.customer_name || "Customer"}</td>
                        <td style={{ padding: "0.875rem 1rem", color: "#9ca3af", fontSize: "0.82rem", textAlign: "center" }}>{o.item_count || 1}</td>
                        <td style={{ padding: "0.875rem 1rem", color: "white", fontSize: "0.82rem", fontWeight: 600 }}>₹{Number(o.seller_revenue || o.total || 0).toLocaleString()}</td>
                        <td style={{ padding: "0.875rem 1rem" }}>
                          <span style={{ background: `${sc}18`, color: sc, fontSize: "0.72rem", fontWeight: 600, padding: "0.25rem 0.625rem", borderRadius: "2rem", textTransform: "capitalize" }}>{o.status}</span>
                        </td>
                        <td style={{ padding: "0.875rem 1rem", color: "#6b7280", fontSize: "0.78rem" }}>{o.placed_at?.slice(0, 10)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length === 0 && <div style={{ padding: "3rem", textAlign: "center", color: "#6b7280" }}>No orders found</div>}
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}

// ── ANALYTICS ─────────────────────────────────────────────────
export function Analytics() {
  const [revenue,  setRevenue]  = useState(null);
  const [catBreak, setCatBreak] = useState([]);
  const [recPerf,  setRecPerf]  = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.allSettled([
      analyticsApi.getRevenueChart(6),
      analyticsApi.getCategoryBreakdown(),
      analyticsApi.getRecommendationPerformance(30),
    ]).then(([rev, cat, rec]) => {
      if (rev.status === "fulfilled") setRevenue(rev.value?.data);
      if (cat.status === "fulfilled") setCatBreak(cat.value?.data?.categories || []);
      if (rec.status === "fulfilled") setRecPerf(rec.value?.data?.performance || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <SellerLayout>
      <div style={{ padding: "2rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Analytics</h1>
          <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Performance overview for your store</p>
        </div>

        {loading ? <TableSkeleton rows={8} /> : (
          <>
            {/* Revenue chart */}
            <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1.5rem" }}>
              <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1.5rem" }}>Monthly Revenue</h2>
              {revenue?.chart?.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={revenue.chart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month_label" stroke="#4b5563" fontSize={11} />
                    <YAxis stroke="#4b5563" fontSize={11} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`₹${v.toLocaleString()}`, "Revenue"]} />
                    <Legend wrapperStyle={{ fontSize: "0.78rem", color: "#9ca3af" }} />
                    <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#9333ea" strokeWidth={2.5} dot={{ fill:"#9333ea", r:4 }} />
                    <Line type="monotone" dataKey="orders" name="Orders" stroke="#f97316" strokeWidth={2} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280" }}>
                  No revenue data yet. Start making sales!
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
              {/* Category breakdown */}
              <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}>Revenue by Category</h2>
                {catBreak.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie data={catBreak} cx="50%" cy="50%" outerRadius={70} dataKey="revenue" nameKey="category_name" label={({ category_name, revenue_pct }) => `${revenue_pct}%`} labelLine={false} fontSize={10}>
                          {catBreak.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`₹${Number(v).toLocaleString()}`, "Revenue"]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", marginTop: "0.5rem" }}>
                      {catBreak.slice(0, 4).map((c, i) => (
                        <div key={c.category_name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: PIE_COLORS[i] }} />
                            <span style={{ color: "#9ca3af", fontSize: "0.75rem" }}>{c.category_name}</span>
                          </div>
                          <span style={{ color: "white", fontSize: "0.75rem", fontWeight: 600 }}>{c.revenue_pct}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>No category data yet.</p>}
              </div>

              {/* Recommendation performance */}
              <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}>Recommendation CTR</h2>
                {recPerf.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {recPerf.map((r) => (
                      <div key={r.rec_type}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                          <span style={{ color: "#9ca3af", fontSize: "0.78rem", textTransform: "capitalize" }}>{r.rec_type.replace(/_/g," ")}</span>
                          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                            <span style={{ color: "#22c55e", fontSize: "0.72rem" }}>CTR {r.ctr_pct}%</span>
                            <span style={{ color: "white", fontSize: "0.78rem", fontWeight: 600 }}>CVR {r.cvr_pct}%</span>
                          </div>
                        </div>
                        <div style={{ height: 4, background: "#1f2937", borderRadius: 2 }}>
                          <div style={{ height: "100%", width: `${Math.min(100, r.ctr_pct * 10)}%`, background: "linear-gradient(90deg,#9333ea,#f97316)", borderRadius: 2 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>No recommendation data yet. Events tracked when users interact with recommendations.</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </SellerLayout>
  );
}
