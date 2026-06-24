import { Link } from "react-router-dom";
import { DollarSign, Package, ShoppingBag, Users, TrendingUp, ArrowUpRight, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell } from "recharts";
import { useSellerDashboard } from "../../hooks/useApi";
import SellerLayout from "../../components/seller/SellerLayout";
import { TableSkeleton } from "../../components/common/Skeleton";

// ── Stat card ─────────────────────────────────────────────────
function StatCard({ label, value, sub, icon, trend }) {
  return (
    <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
        <div style={{ width: 42, height: 42, borderRadius: "0.75rem", background: "rgba(147,51,234,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#a855f7" }}>{icon}</div>
        {trend && (
          <span style={{ display: "flex", alignItems: "center", gap: "0.2rem", color: "#22c55e", fontSize: "0.75rem", fontWeight: 600 }}>
            <ArrowUpRight size={13} />{trend}
          </span>
        )}
      </div>
      <p style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, color: "white", marginBottom: "0.25rem" }}>{value}</p>
      <p style={{ color: "#6b7280", fontSize: "0.78rem" }}>{label}</p>
      {sub && <p style={{ color: "#4b5563", fontSize: "0.72rem", marginTop: "0.2rem" }}>{sub}</p>}
    </div>
  );
}

const TOOLTIP_STYLE = { background: "#1f2937", border: "1px solid rgba(147,51,234,0.3)", borderRadius: "0.5rem", color: "white", fontSize: "0.78rem" };
const COLORS = ["#9333ea", "#f97316", "#3b82f6", "#22c55e", "#ec4899"];

export default function SellerDashboard() {
  const { dashboard, revenue, topProds, loading } = useSellerDashboard();

  return (
    <SellerLayout>
      <div style={{ padding: "2rem" }}>
        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Dashboard</h1>
          <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Welcome back! Here's your store overview.</p>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <>
            {/* KPI Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
              <StatCard label="Total Revenue"    value={`₹${((dashboard?.revenue?.total || 0) / 100000).toFixed(1)}L`}    sub="All time"        icon={<DollarSign size={20}/>}  trend="+18%" />
              <StatCard label="This Month"       value={`₹${((dashboard?.revenue?.this_month || 0) / 1000).toFixed(0)}K`} sub="Current month"   icon={<TrendingUp size={20}/>}  trend="+12%" />
              <StatCard label="Total Orders"     value={dashboard?.orders?.total || 0}                                      sub={`${dashboard?.orders?.pending || 0} pending`} icon={<ShoppingBag size={20}/>} />
              <StatCard label="Active Products"  value={dashboard?.products?.active_products || 0}                          sub={`${dashboard?.products?.out_of_stock || 0} out of stock`} icon={<Package size={20}/>} />
              <StatCard label="Customers"        value={dashboard?.customers || 0}                                          sub="Unique buyers"   icon={<Users size={20}/>} />
            </div>

            {/* Charts row */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
              {/* Revenue chart */}
              <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                  <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem" }}>Revenue Trend</h2>
                  <span style={{ color: "#6b7280", fontSize: "0.75rem" }}>Last 6 months</span>
                </div>
                {revenue?.chart?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={revenue.chart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="month_label" stroke="#4b5563" fontSize={11} />
                      <YAxis stroke="#4b5563" fontSize={11} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`₹${v.toLocaleString()}`, "Revenue"]} />
                      <Line type="monotone" dataKey="revenue" stroke="#9333ea" strokeWidth={2.5} dot={{ fill: "#9333ea", r: 4 }} activeDot={{ r: 6, fill: "#f97316" }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", color: "#6b7280", fontSize: "0.85rem" }}>
                    No revenue data yet. Start selling to see your chart!
                  </div>
                )}
              </div>

              {/* Top products */}
              <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}>Top Products</h2>
                {topProds.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                    {topProds.slice(0, 5).map((p, i) => (
                      <div key={p.id} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <span style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, color: "#6b7280", fontSize: "0.78rem", width: 16 }}>#{i + 1}</span>
                        <div style={{ flex: 1 }}>
                          <p style={{ color: "#d1d5db", fontSize: "0.8rem", fontWeight: 500 }}>{p.name?.slice(0, 28)}…</p>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#6b7280", fontSize: "0.7rem" }}>{p.units_sold || 0} sold</span>
                            <span style={{ color: "#a855f7", fontSize: "0.7rem", fontWeight: 600 }}>₹{((p.revenue || 0) / 1000).toFixed(1)}k</span>
                          </div>
                          <div style={{ height: 3, background: "#1f2937", borderRadius: 2, marginTop: "0.3rem" }}>
                            <div style={{ height: "100%", borderRadius: 2, background: COLORS[i % COLORS.length], width: `${Math.min(100, ((p.units_sold || 0) / (topProds[0]?.units_sold || 1)) * 100)}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>No sales data yet.</p>
                )}
              </div>
            </div>

            {/* Stock alerts */}
            {(dashboard?.products?.out_of_stock > 0 || dashboard?.products?.low_stock > 0) && (
              <div style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)", borderRadius: "1rem", padding: "1.25rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                <AlertTriangle size={20} color="#f97316" />
                <div>
                  <p style={{ color: "#f97316", fontWeight: 600, fontSize: "0.875rem" }}>Stock Alert</p>
                  <p style={{ color: "#9ca3af", fontSize: "0.82rem" }}>
                    {dashboard?.products?.out_of_stock} out of stock · {dashboard?.products?.low_stock} low stock
                  </p>
                </div>
                <Link to="/seller/products" style={{ marginLeft: "auto", textDecoration: "none" }}>
                  <button className="btn-outline" style={{ fontSize: "0.82rem", padding: "0.4rem 1rem" }}>Manage Stock</button>
                </Link>
              </div>
            )}

            {/* Quick links */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem" }}>
              {[
                ["/seller/add-product", "➕", "Add Product", "List a new item"],
                ["/seller/products",    "📦", "Manage Products", "Edit your listings"],
                ["/seller/orders",      "🛒", "View Orders",    "Manage orders"],
                ["/seller/analytics",   "📊", "Analytics",      "Deep insights"],
              ].map(([to, emoji, label, sub]) => (
                <Link key={to} to={to} style={{ textDecoration: "none", background: "#111827", borderRadius: "0.875rem", padding: "1.25rem", border: "1px solid rgba(255,255,255,0.06)", transition: "all 0.2s", display: "block" }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = "#9333ea"}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}>
                  <p style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>{emoji}</p>
                  <p style={{ color: "white", fontWeight: 600, fontSize: "0.875rem" }}>{label}</p>
                  <p style={{ color: "#6b7280", fontSize: "0.75rem" }}>{sub}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </SellerLayout>
  );
}
