/**
 * FrequentlyBoughtTogether — Amazon-style bundle recommendation widget
 * ──────────────────────────────────────────────────────────────────
 * Anchored to one product (primaryProductId). Pulls co-purchase
 * recommendations from the ML service via recommendApi.frequentlyBought,
 * lets the user check/uncheck items, shows a combined total, and adds
 * all checked items to the cart in one click.
 */

import { useState, useEffect } from "react";
import { Plus, ShoppingCart, Loader2 } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { recommendApi } from "../../api";

const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || "http://localhost:5000/uploads";

function getImage(product) {
  if (product.image && product.image.startsWith("http")) return product.image;
  if (product.image) return `${UPLOAD_URL}/products/${product.image}`;
  return `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop`;
}

export default function FrequentlyBoughtTogether({ primaryProductId, primaryProduct, topN = 3 }) {
  const { addToCart } = useCart();
  const [items,    setItems]    = useState([]);   // recommended companion products
  const [checked,  setChecked]  = useState({});   // { product_id: bool }
  const [loading,  setLoading]  = useState(true);
  const [adding,   setAdding]   = useState(false);
  const [added,    setAdded]    = useState(false);

  useEffect(() => {
    if (!primaryProductId) return;
    let cancelled = false;
    setLoading(true);

    recommendApi.frequentlyBought(primaryProductId, topN).then((res) => {
      if (cancelled) return;
      const recs = res?.recommendations || res?.data?.recommendations || [];
      setItems(recs);
      // default everything checked, like Amazon
      const initial = {};
      recs.forEach((p) => { initial[p.product_id || p.id] = true; });
      setChecked(initial);
      setLoading(false);

      // track impressions for the recommendation engine
      recs.forEach((p) => recommendApi.track(p.product_id || p.id, "impression", "frequently_bought"));
    });

    return () => { cancelled = true; };
  }, [primaryProductId, topN]);

  if (loading) {
    return (
      <div style={{ background:"#111827", borderRadius:"1rem", padding:"1.5rem",
                    border:"1px solid rgba(255,255,255,0.06)", marginBottom:"1.5rem",
                    display:"flex", alignItems:"center", gap:"0.5rem", color:"#6b7280" }}>
        <Loader2 size={16} className="spin" />
        <span style={{ fontSize:"0.85rem" }}>Finding things you might also need…</span>
      </div>
    );
  }

  if (!items.length) return null; // nothing to recommend, don't show empty widget

  const checkedItems = items.filter((p) => checked[p.product_id || p.id]);
  const bundleTotal = checkedItems.reduce((s, p) => s + Number(p.price), 0)
    + (primaryProduct ? Number(primaryProduct.price) : 0);

  const toggle = (pid) => setChecked((c) => ({ ...c, [pid]: !c[pid] }));

  const handleAddAll = async () => {
    if (!checkedItems.length || adding) return;
    setAdding(true);
    for (const p of checkedItems) {
      await addToCart({ product_id: p.product_id || p.id, ...p }, 1);
      recommendApi.track(p.product_id || p.id, "add_to_cart", "frequently_bought");
    }
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div style={{ background:"#111827", borderRadius:"1rem", padding:"1.5rem",
                  border:"1px solid rgba(255,255,255,0.06)", marginBottom:"1.5rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.25rem" }}>
        <ShoppingCart size={18} color="#9333ea" />
        <h2 style={{ fontFamily:"Syne,sans-serif", fontWeight:700, fontSize:"1.1rem", color:"white" }}>
          Frequently Bought Together
        </h2>
      </div>

      {/* Item row with plus connectors */}
      <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", flexWrap:"wrap", marginBottom:"1.25rem" }}>
        {primaryProduct && (
          <>
            <BundleTile product={primaryProduct} isPrimary checked readOnly />
            <Plus size={16} color="#6b7280" />
          </>
        )}
        {items.map((p, i) => (
          <div key={p.product_id || p.id} style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
            <BundleTile
              product={p}
              checked={!!checked[p.product_id || p.id]}
              onToggle={() => toggle(p.product_id || p.id)}
            />
            {i < items.length - 1 && <Plus size={16} color="#6b7280" />}
          </div>
        ))}
      </div>

      {/* Total + add button */}
      <div style={{ display:"flex", alignItems:"center", gap:"1.5rem", flexWrap:"wrap" }}>
        <div>
          <p style={{ color:"#9ca3af", fontSize:"0.8rem", marginBottom:"0.2rem" }}>
            Total for {checkedItems.length + (primaryProduct ? 1 : 0)} item{(checkedItems.length + (primaryProduct ? 1 : 0)) !== 1 ? "s" : ""}
          </p>
          <p style={{ fontFamily:"Syne,sans-serif", fontWeight:700, fontSize:"1.35rem", color:"white" }}>
            ₹{bundleTotal.toLocaleString()}
          </p>
        </div>
        <button
          onClick={handleAddAll}
          disabled={!checkedItems.length || adding}
          className="btn-primary"
          style={{ padding:"0.7rem 1.5rem", fontSize:"0.9rem", fontWeight:600,
                   opacity: !checkedItems.length ? 0.5 : 1,
                   cursor: !checkedItems.length ? "not-allowed" : "pointer" }}
        >
          {adding ? "Adding…" : added ? "Added! ✓" : `Add ${checkedItems.length} to Cart`}
        </button>
      </div>
    </div>
  );
}

function BundleTile({ product, checked, onToggle, isPrimary, readOnly }) {
  const pid = product.product_id || product.id;
  return (
    <div style={{ width:128, position:"relative" }}>
      <div style={{ position:"relative", width:96, height:96, borderRadius:"0.625rem",
                    overflow:"hidden", background:"#1a1a2e", margin:"0 auto 0.5rem" }}>
        <img src={getImage(product)} alt={product.name}
          style={{ width:"100%", height:"100%", objectFit:"cover" }}
          onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200"; }} />
        <label style={{ position:"absolute", top:6, left:6, width:18, height:18,
                        background: checked ? "#9333ea" : "rgba(0,0,0,0.55)",
                        border: checked ? "none" : "1px solid rgba(255,255,255,0.4)",
                        borderRadius:4, display:"flex", alignItems:"center", justifyContent:"center",
                        cursor: readOnly ? "default" : "pointer" }}>
          <input type="checkbox" checked={!!checked} onChange={readOnly ? undefined : onToggle}
            disabled={readOnly} style={{ display:"none" }} />
          {checked && <span style={{ color:"white", fontSize:"0.7rem", fontWeight:700 }}>✓</span>}
        </label>
      </div>
      <p style={{ color: isPrimary ? "#a855f7" : "#9ca3af", fontSize:"0.68rem", marginBottom:"0.15rem" }}>
        {isPrimary ? "This item" : ""}
      </p>
      <p style={{ color:"#e5e7eb", fontSize:"0.75rem", lineHeight:1.3, display:"-webkit-box",
                  WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden", minHeight:"2.1rem" }}>
        {product.name}
      </p>
      <p style={{ color:"white", fontSize:"0.85rem", fontWeight:700, marginTop:"0.2rem" }}>
        ₹{Number(product.price).toLocaleString()}
      </p>
    </div>
  );
}
