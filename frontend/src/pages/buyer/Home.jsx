/**
 * Home Page
 * ─────────
 * Shows hero banner, categories, and recommendation sections.
 * Falls back gracefully if ML service is unavailable —
 * loads products directly from the backend instead.
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Zap, Shield, Truck, RotateCcw } from "lucide-react";
import { useAuth }      from "../../context/AuthContext";
import { productsApi }  from "../../api";
import { recommendApi } from "../../api";
import ProductRow       from "../../components/product/ProductRow";
import { PageSkeleton } from "../../components/common/Skeleton";

const BANNERS = [
  {
    title: "Next-Gen Tech Awaits",
    subtitle: "Up to 40% off on Electronics",
    cta: "Shop Electronics",
    link: "/products?category=Electronics",
    gradient: "linear-gradient(135deg,#1a0a2e 0%,#2d1b69 50%,#0a0a1a 100%)",
    accent: "#a855f7",
  },
  {
    title: "Fashion Forward",
    subtitle: "New arrivals every week",
    cta: "Explore Fashion",
    link: "/products?category=Fashion",
    gradient: "linear-gradient(135deg,#1a0a00 0%,#7c2d12 50%,#0a0a0a 100%)",
    accent: "#f97316",
  },
  {
    title: "Home Essentials",
    subtitle: "Smart deals on kitchen & living",
    cta: "Shop Home",
    link: "/products?category=Home%20%26%20Kitchen",
    gradient: "linear-gradient(135deg,#0a1a0a 0%,#14532d 50%,#0a0a0a 100%)",
    accent: "#22c55e",
  },
];

const CATEGORIES = ["Electronics","Fashion","Home & Kitchen","Books","Sports","Beauty","Toys"];

export default function Home() {
  const { user } = useAuth();
  const [bannerIdx, setBannerIdx] = useState(0);

  // Product lists
  const [trending,     setTrending]     = useState([]);
  const [deals,        setDeals]        = useState([]);
  const [personalized, setPersonalized] = useState([]);
  const [recentlyView, setRecentlyView] = useState([]);
  const [loading,      setLoading]      = useState(true);

  // Banner auto-rotate
  useEffect(() => {
    const t = setInterval(() => setBannerIdx((i) => (i + 1) % BANNERS.length), 4500);
    return () => clearInterval(t);
  }, []);

  // Load products — tries ML first, falls back to direct backend
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Try ML service for trending + deals
        const [trendRes, dealsRes] = await Promise.allSettled([
          recommendApi.trending(8),
          recommendApi.deals(8),
        ]);

        if (trendRes.status === "fulfilled" && trendRes.value?.recommendations?.length > 0) {
          setTrending(trendRes.value.recommendations);
        } else {
          // ML unavailable — load from backend directly
          const res = await productsApi.list({ sort: "popular", limit: 8 });
          setTrending(res.data || []);
        }

        if (dealsRes.status === "fulfilled" && dealsRes.value?.recommendations?.length > 0) {
          setDeals(dealsRes.value.recommendations);
        } else {
          // ML unavailable — sort by discount from backend
          const res = await productsApi.list({ sort: "newest", limit: 8 });
          setDeals(res.data || []);
        }

        // Load personalized + recently viewed if user is logged in
        if (user?.id) {
          const [persRes, rvRes] = await Promise.allSettled([
            recommendApi.forUser(user.id, 12),
            recommendApi.recentlyViewed(user.id, 6),
          ]);
          if (persRes.status === "fulfilled") setPersonalized(persRes.value?.recommendations || []);
          if (rvRes.status  === "fulfilled")  setRecentlyView(rvRes.value?.recently_viewed   || []);
        }
      } catch (_) {
        // Final fallback — load any products from backend
        try {
          const res = await productsApi.list({ limit: 12 });
          setTrending(res.data || []);
        } catch (__) {
          // Backend also unavailable — show empty state
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const banner = BANNERS[bannerIdx];

  return (
    <div>
      {/* ── Hero Banner ──────────────────────────────────────── */}
      <div style={{
        background:  banner.gradient,
        padding:     "3rem 0",
        transition:  "background 1s ease",
        position:    "relative",
        overflow:    "hidden",
        minHeight:   220,
      }}>
        {/* Decorative glow */}
        <div style={{ position: "absolute", top: "50%", right: "5%", width: 280, height: 280, borderRadius: "50%", background: `radial-gradient(circle, ${banner.accent}22 0%, transparent 70%)`, transform: "translateY(-50%)", pointerEvents: "none" }} />

        <div className="page-container" style={{ position: "relative" }}>
          <div style={{ maxWidth: 520 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(255,255,255,0.08)", borderRadius: "2rem", padding: "0.3rem 0.875rem", marginBottom: "1rem" }}>
              <Zap size={13} color={banner.accent} />
              <span style={{ fontSize: "0.78rem", color: banner.accent, fontWeight: 500 }}>Limited Time Offer</span>
            </div>
            <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 800, color: "white", lineHeight: 1.15, marginBottom: "0.75rem" }}>
              {banner.title}
            </h1>
            <p style={{ color: "#d1d5db", fontSize: "1rem", marginBottom: "1.5rem" }}>{banner.subtitle}</p>
            <Link to={banner.link} style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: banner.accent, color: "white", padding: "0.625rem 1.5rem", borderRadius: "0.5rem", fontWeight: 500, textDecoration: "none", transition: "opacity 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = "0.85"}
              onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}>
              {banner.cta} <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Dot indicators */}
        <div style={{ display: "flex", justifyContent: "center", gap: "0.4rem", marginTop: "1.5rem" }}>
          {BANNERS.map((_, i) => (
            <button key={i} onClick={() => setBannerIdx(i)}
              style={{ width: i === bannerIdx ? 24 : 8, height: 8, borderRadius: 4, background: i === bannerIdx ? banner.accent : "rgba(255,255,255,0.3)", border: "none", cursor: "pointer", transition: "all 0.3s", padding: 0 }} />
          ))}
        </div>
      </div>

      {/* ── Trust badges ──────────────────────────────────────── */}
      <div style={{ background: "#111827", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="page-container" style={{ display: "flex", justifyContent: "space-around", padding: "0.875rem 0", flexWrap: "wrap", gap: "0.5rem" }}>
          {[
            { icon: <Truck size={15}/>,     text: "Free Delivery over ₹499" },
            { icon: <RotateCcw size={15}/>, text: "10-Day Easy Returns" },
            { icon: <Shield size={15}/>,    text: "100% Secure Payments" },
            { icon: <Zap size={15}/>,       text: "Same-Day Dispatch" },
          ].map(({ icon, text }) => (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#9ca3af", fontSize: "0.8rem" }}>
              <span style={{ color: "#9333ea" }}>{icon}</span>{text}
            </div>
          ))}
        </div>
      </div>

      {/* ── Main content ──────────────────────────────────────── */}
      <div className="page-container" style={{ paddingTop: "2rem", paddingBottom: "3rem" }}>
        {/* Category pills */}
        <div style={{ display: "flex", gap: "0.75rem", overflowX: "auto", paddingBottom: "0.5rem", scrollbarWidth: "none", marginBottom: "2.5rem" }}>
          {CATEGORIES.map((cat) => (
            <Link key={cat} to={`/products?category=${encodeURIComponent(cat)}`}
              style={{ textDecoration: "none", background: "#111827", border: "1px solid rgba(147,51,234,0.2)", borderRadius: "0.75rem", padding: "0.75rem 1.25rem", color: "#d1d5db", fontSize: "0.82rem", fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#9333ea"; e.currentTarget.style.color = "#a855f7"; e.currentTarget.style.background = "rgba(147,51,234,0.1)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(147,51,234,0.2)"; e.currentTarget.style.color = "#d1d5db"; e.currentTarget.style.background = "#111827"; }}>
              {cat}
            </Link>
          ))}
        </div>

        {/* Product sections */}
        {loading ? (
          <PageSkeleton count={8} />
        ) : (
          <>
            {/* Personalized — only for logged-in users */}
            {user && personalized.length > 0 && (
              <ProductRow
                title={`👋 For You, ${user.name?.split(" ")[0] || "there"}`}
                products={personalized}
                accent="#9333ea"
                recType="personalized"
              />
            )}

            {/* Recently viewed */}
            {user && recentlyView.length > 0 && (
              <ProductRow
                title="🕑 Recently Viewed"
                products={recentlyView}
                accent="#f97316"
                recType="recently_viewed"
              />
            )}

            {/* Top deals */}
            {deals.length > 0 && (
              <ProductRow
                title="⚡ Today's Top Deals"
                products={deals}
                accent="#f97316"
                recType="top_deals"
              />
            )}

            {/* Trending */}
            {trending.length > 0 && (
              <ProductRow
                title="🔥 Trending Now"
                products={trending}
                accent="#9333ea"
                recType="trending"
              />
            )}

            {/* Empty state — shown if no products loaded at all */}
            {!loading && trending.length === 0 && deals.length === 0 && (
              <div style={{ textAlign: "center", padding: "4rem 0" }}>
                <p style={{ fontSize: "3rem", marginBottom: "1rem" }}>🛒</p>
                <h2 style={{ fontFamily: "Syne,sans-serif", color: "white", marginBottom: "0.75rem" }}>
                  No products yet
                </h2>
                <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
                  Make sure the backend and ML services are running.
                </p>
                <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                  <div style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", padding: "1rem 1.5rem", fontSize: "0.82rem", color: "#9ca3af" }}>
                    Backend: <span style={{ color: "#22c55e" }}>npm run dev</span> in /backend
                  </div>
                  <div style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.75rem", padding: "1rem 1.5rem", fontSize: "0.82rem", color: "#9ca3af" }}>
                    ML: <span style={{ color: "#22c55e" }}>python app.py</span> in /recommender
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
