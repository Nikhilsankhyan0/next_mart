import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "../../hooks/useApi";
import ProductCard from "../../components/product/ProductCard";
import { PageSkeleton } from "../../components/common/Skeleton";
import { productsApi } from "../../api";

const CATEGORIES = ["Electronics","Fashion","Home & Kitchen","Books","Sports","Beauty","Toys","Automotive"];
const SORT_OPTIONS = [
  { value: "",           label: "Relevance" },
  { value: "price_asc",  label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating",     label: "Top Rated" },
  { value: "popular",    label: "Most Popular" },
  { value: "newest",     label: "Newest First" },
];

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters,  setShowFilters]  = useState(false);
  const [categories,   setCategories]   = useState([]);

  const category  = searchParams.get("category") || "";
  const search    = searchParams.get("search")   || "";
  const sort      = searchParams.get("sort")     || "";
  const minPrice  = searchParams.get("minPrice") || "";
  const maxPrice  = searchParams.get("maxPrice") || "";

  // Fetch categories on mount
  useEffect(() => {
    productsApi.getCategories().then((res) => setCategories(res.data?.categories || [])).catch(() => {});
  }, []);

  const { products, total, loading } = useProducts({
    ...(category && { category: encodeURIComponent(category) }),
    ...(search    && { search }),
    ...(sort      && { sort }),
    ...(minPrice  && { min_price: minPrice }),
    ...(maxPrice  && { max_price: maxPrice }),
    limit: 20,
  });

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    setSearchParams(p);
  };

  const clearAll = () => setSearchParams(new URLSearchParams());

  const hasFilters = category || search || minPrice || maxPrice;

  return (
    <div className="page-container" style={{ paddingTop: "1.5rem", paddingBottom: "3rem" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.5rem", fontWeight: 700, color: "white" }}>
            {search ? `Results for "${search}"` : category || "All Products"}
          </h1>
          <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "0.25rem" }}>{total} products found</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <select value={sort} onChange={(e) => setParam("sort", e.target.value)}
            style={{ background: "#111827", border: "1px solid #374151", borderRadius: "0.5rem", padding: "0.5rem 0.875rem", color: "white", fontSize: "0.85rem", outline: "none", cursor: "pointer" }}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button onClick={() => setShowFilters(!showFilters)}
            style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: showFilters ? "rgba(147,51,234,0.2)" : "#111827", border: `1px solid ${showFilters ? "#9333ea" : "#374151"}`, borderRadius: "0.5rem", padding: "0.5rem 0.875rem", color: showFilters ? "#a855f7" : "white", fontSize: "0.85rem", cursor: "pointer" }}>
            <SlidersHorizontal size={15} /> Filters
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: "1.5rem" }}>
        {/* Sidebar */}
        {showFilters && (
          <div style={{ width: 220, flexShrink: 0 }}>
            <div style={{ background: "#111827", borderRadius: "0.875rem", padding: "1rem", marginBottom: "1rem", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.875rem" }}>
                <h3 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "0.9rem" }}>Categories</h3>
                {hasFilters && (
                  <button onClick={clearAll} style={{ background: "none", border: "none", cursor: "pointer", color: "#a855f7", fontSize: "0.75rem" }}>Clear all</button>
                )}
              </div>
              {["", ...CATEGORIES].map((cat) => (
                <button key={cat} onClick={() => setParam("category", cat)}
                  style={{ display: "block", width: "100%", textAlign: "left", padding: "0.4rem 0.5rem", borderRadius: "0.375rem", border: "none", cursor: "pointer", fontSize: "0.82rem", background: category === cat ? "rgba(147,51,234,0.2)" : "transparent", color: category === cat ? "#a855f7" : "#9ca3af", fontWeight: category === cat ? 600 : 400, transition: "all 0.15s" }}>
                  {cat || "All Categories"}
                </button>
              ))}
            </div>

            {/* Price Filter */}
            <div style={{ background: "#111827", borderRadius: "0.875rem", padding: "1rem", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "0.9rem", marginBottom: "0.875rem" }}>Price Range</h3>
              {[["", "", "All Prices"], ["0", "1000", "Under ₹1,000"], ["1000", "10000", "₹1,000 – ₹10,000"], ["10000", "50000", "₹10,000 – ₹50,000"], ["50000", "500000", "Above ₹50,000"]].map(([min, max, label]) => (
                <button key={label} onClick={() => { setParam("minPrice", min); setParam("maxPrice", max); }}
                  style={{ display: "block", width: "100%", textAlign: "left", padding: "0.4rem 0.5rem", borderRadius: "0.375rem", border: "none", cursor: "pointer", fontSize: "0.82rem", background: minPrice === min && maxPrice === max ? "rgba(147,51,234,0.2)" : "transparent", color: minPrice === min && maxPrice === max ? "#a855f7" : "#9ca3af", transition: "all 0.15s" }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Products grid */}
        <div style={{ flex: 1 }}>
          {/* Active filters */}
          {hasFilters && (
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              {category && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "rgba(147,51,234,0.15)", border: "1px solid rgba(147,51,234,0.3)", borderRadius: "2rem", padding: "0.25rem 0.75rem", color: "#a855f7", fontSize: "0.78rem" }}>
                  {category}
                  <button onClick={() => setParam("category", "")} style={{ background: "none", border: "none", cursor: "pointer", color: "#a855f7", display: "flex" }}><X size={12} /></button>
                </span>
              )}
              {search && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "rgba(249,115,22,0.15)", border: "1px solid rgba(249,115,22,0.3)", borderRadius: "2rem", padding: "0.25rem 0.75rem", color: "#fb923c", fontSize: "0.78rem" }}>
                  "{search}"
                  <button onClick={() => setParam("search", "")} style={{ background: "none", border: "none", cursor: "pointer", color: "#fb923c", display: "flex" }}><X size={12} /></button>
                </span>
              )}
            </div>
          )}

          {loading ? <PageSkeleton count={12} /> : products.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem 0", color: "#6b7280" }}>
              <p style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</p>
              <p style={{ fontSize: "1.1rem", fontWeight: 500, color: "#9ca3af" }}>No products found</p>
              <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>Try adjusting your filters</p>
              {hasFilters && <button onClick={clearAll} className="btn-outline" style={{ marginTop: "1.5rem" }}>Clear Filters</button>}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1.25rem" }}>
              {products.map((p) => <ProductCard key={p.product_id || p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
