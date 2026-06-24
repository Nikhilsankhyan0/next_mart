/**
 * Product Detail Page
 * ────────────────────
 * - Loads product from backend API
 * - Loads similar + FBT from ML service (via proxy)
 * - Tracks views for recommendation engine
 * - Cart operations synced to backend
 */

import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Star, ShoppingCart, Zap, ChevronRight,
  Heart, Shield, Truck, RotateCcw, Package
} from "lucide-react";
import { useProduct, useRecommend } from "../../hooks/useApi";
import { useCart }        from "../../context/CartContext";
import { useAuth }        from "../../context/AuthContext";
import { recommendApi }   from "../../api";
import ProductRow         from "../../components/product/ProductRow";
import { PageSkeleton }   from "../../components/common/Skeleton";

const UPLOAD = import.meta.env.VITE_UPLOAD_URL || "http://localhost:5000/uploads";

function getImage(product) {
  if (!product) return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600";
  const img = product.images?.find((i) => i.is_primary)?.url
           || product.images?.[0]?.url
           || product.image;
  if (!img) return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600";
  if (img.startsWith("http")) return img;
  return `${UPLOAD}/products/${img}`;
}

export default function ProductDetail() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { addToCart }= useCart();
  const { user }     = useAuth();

  const [qty,        setQty]        = useState(1);
  const [tab,        setTab]        = useState("description");
  const [cartStatus, setCartStatus] = useState("idle"); // idle | adding | done
  const [wishlisted, setWishlisted] = useState(false);

  // Load product from backend
  const { product, loading, error } = useProduct(id);

  // Load recommendations from ML service
  const { recommendations: similar }   = useRecommend("similar",           id, { topN: 6 });
  const { recommendations: fbt }       = useRecommend("frequently-bought", id, { topN: 4 });
  const { recommendations: recentlyV } = useRecommend("recently-viewed",   null, { topN: 4 });

  // Loading state
  if (loading) return (
    <div className="page-container" style={{ paddingTop: "1.5rem" }}>
      <PageSkeleton count={1} />
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3rem", marginTop:"1rem" }}>
        <div className="shimmer-bg" style={{ aspectRatio:"1", borderRadius:"1rem" }} />
        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          {[40,200,100,80,150].map((w,i) => (
            <div key={i} className="shimmer-bg" style={{ height: i===1?60:20, width:`${w}%`, borderRadius:6 }} />
          ))}
        </div>
      </div>
    </div>
  );

  // Not found
  if (error || !product) return (
    <div className="page-container" style={{ paddingTop:"4rem", textAlign:"center" }}>
      <p style={{ fontSize:"3rem", marginBottom:"1rem" }}>😕</p>
      <h2 style={{ fontFamily:"Syne,sans-serif", marginBottom:"1rem" }}>Product not found</h2>
      <button onClick={() => navigate("/products")} className="btn-primary">
        Browse Products
      </button>
    </div>
  );

  const discount = product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const handleAddToCart = async () => {
    setCartStatus("adding");
    const res = await addToCart(
      { product_id: product.id || product.product_id, ...product },
      qty
    );
    if (res?.success !== false) {
      setCartStatus("done");
      recommendApi.track(product.id, "add_to_cart", "direct");
      setTimeout(() => setCartStatus("idle"), 2000);
    } else {
      setCartStatus("idle");
    }
  };

  const handleBuyNow = async () => {
    await addToCart({ product_id: product.id || product.product_id, ...product }, qty);
    navigate("/checkout");
  };

  const cartLabel = { idle:"Add to Cart", adding:"Adding...", done:"✓ Added!" }[cartStatus];
  const tags = typeof product.tags === "string"
    ? JSON.parse(product.tags || "[]")
    : (product.tags || []);

  return (
    <div className="page-container" style={{ paddingTop:"1.5rem", paddingBottom:"3rem" }}>

      {/* Breadcrumb */}
      <div style={{ display:"flex", alignItems:"center", gap:"0.4rem", fontSize:"0.78rem", color:"#6b7280", marginBottom:"1.5rem" }}>
        <span style={{ cursor:"pointer", color:"#9333ea" }} onClick={() => navigate("/")}>Home</span>
        <ChevronRight size={12} />
        <span style={{ cursor:"pointer", color:"#9333ea" }} onClick={() => navigate(`/products?category=${encodeURIComponent(product.category_name || "")}`)}>
          {product.category_name || "Products"}
        </span>
        <ChevronRight size={12} />
        <span style={{ color:"#d1d5db" }}>{product.name?.slice(0,40)}…</span>
      </div>

      {/* Main product section */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3rem", marginBottom:"3rem" }}>

        {/* Image */}
        <div>
          <div style={{ background:"#111827", borderRadius:"1rem", overflow:"hidden", border:"1px solid rgba(255,255,255,0.06)", aspectRatio:"1", position:"relative" }}>
            {discount > 0 && (
              <div style={{ position:"absolute", top:12, left:12, background:"#f97316", color:"white", fontSize:"0.75rem", fontWeight:700, padding:"0.25rem 0.625rem", borderRadius:"0.375rem", zIndex:2 }}>
                {discount}% OFF
              </div>
            )}
            <img
              src={getImage(product)}
              alt={product.name}
              style={{ width:"100%", height:"100%", objectFit:"cover" }}
              onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"; }}
            />
          </div>

          {/* Wishlist + Share */}
          <div style={{ display:"flex", gap:"0.75rem", marginTop:"1rem" }}>
            <button
              onClick={() => setWishlisted(!wishlisted)}
              style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", background:"#111827", border:"1px solid rgba(255,255,255,0.1)", borderRadius:"0.5rem", padding:"0.625rem", cursor:"pointer", color: wishlisted ? "#f97316" : "#9ca3af", fontSize:"0.85rem" }}>
              <Heart size={16} fill={wishlisted ? "#f97316" : "none"} />
              {wishlisted ? "Wishlisted" : "Add to Wishlist"}
            </button>
          </div>
        </div>

        {/* Info */}
        <div>
          <p style={{ color:"#9333ea", fontSize:"0.8rem", fontWeight:500, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:"0.5rem" }}>
            {product.brand || product.seller_name}
          </p>
          <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:"1.6rem", fontWeight:700, lineHeight:1.3, marginBottom:"1rem" }}>
            {product.name}
          </h1>

          {/* Rating */}
          {product.rating_avg > 0 && (
            <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"1.25rem" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"0.25rem", background:"#14532d", padding:"0.25rem 0.6rem", borderRadius:"0.375rem" }}>
                {[...Array(5)].map((_,i) => (
                  <Star key={i} size={14}
                    fill={i < Math.floor(product.rating_avg) ? "#22c55e" : "none"}
                    color="#22c55e" />
                ))}
                <span style={{ color:"#22c55e", fontSize:"0.82rem", fontWeight:600, marginLeft:"0.25rem" }}>
                  {product.rating_avg}
                </span>
              </div>
              <span style={{ color:"#6b7280", fontSize:"0.82rem" }}>
                {product.rating_count?.toLocaleString()} ratings
              </span>
            </div>
          )}

          {/* Price box */}
          <div style={{ background:"#111827", borderRadius:"0.75rem", padding:"1.25rem", marginBottom:"1.25rem", border:"1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display:"flex", alignItems:"baseline", gap:"0.75rem", marginBottom:"0.25rem" }}>
              <span style={{ fontFamily:"Syne,sans-serif", fontSize:"2rem", fontWeight:800, color:"white" }}>
                ₹{Number(product.price).toLocaleString()}
              </span>
              {discount > 0 && (
                <>
                  <span style={{ color:"#6b7280", fontSize:"1rem", textDecoration:"line-through" }}>
                    ₹{Number(product.original_price).toLocaleString()}
                  </span>
                  <span style={{ color:"#22c55e", fontSize:"0.85rem", fontWeight:600 }}>
                    Save {discount}%
                  </span>
                </>
              )}
            </div>
            <p style={{ color:"#6b7280", fontSize:"0.78rem" }}>Inclusive of all taxes · Free delivery</p>
          </div>

          {/* Stock */}
          <div style={{ marginBottom:"1.25rem" }}>
            {product.stock > 0 ? (
              <span style={{ color:"#22c55e", fontSize:"0.85rem", fontWeight:600, display:"flex", alignItems:"center", gap:"0.4rem" }}>
                <Package size={14} /> In Stock — {product.stock} units available
              </span>
            ) : (
              <span style={{ color:"#ef4444", fontSize:"0.85rem", fontWeight:600 }}>Out of Stock</span>
            )}
          </div>

          {/* Quantity */}
          <div style={{ display:"flex", alignItems:"center", gap:"1rem", marginBottom:"1.5rem" }}>
            <span style={{ color:"#9ca3af", fontSize:"0.85rem" }}>Quantity:</span>
            <div style={{ display:"flex", alignItems:"center", border:"1px solid #374151", borderRadius:"0.5rem", overflow:"hidden" }}>
              <button
                onClick={() => setQty((q) => Math.max(1, q-1))}
                style={{ width:36, height:36, background:"#1f2937", border:"none", color:"white", fontSize:"1.2rem", cursor:"pointer" }}>−</button>
              <span style={{ width:40, textAlign:"center", color:"white", fontWeight:600 }}>{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 10, q+1))}
                style={{ width:36, height:36, background:"#1f2937", border:"none", color:"white", fontSize:"1.2rem", cursor:"pointer" }}>+</button>
            </div>
          </div>

          {/* CTA buttons */}
          <div style={{ display:"flex", gap:"0.75rem", marginBottom:"1.5rem" }}>
            <button
              onClick={handleAddToCart}
              disabled={!product.stock || cartStatus === "adding"}
              style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", background: cartStatus==="done" ? "#14532d" : "#9333ea", color:"white", border:"none", borderRadius:"0.75rem", padding:"0.875rem", fontSize:"0.95rem", fontWeight:600, cursor: product.stock ? "pointer" : "not-allowed", transition:"all 0.2s" }}>
              <ShoppingCart size={18} />{cartLabel}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={!product.stock}
              style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", background:"#f97316", color:"white", border:"none", borderRadius:"0.75rem", padding:"0.875rem", fontSize:"0.95rem", fontWeight:600, cursor: product.stock ? "pointer" : "not-allowed" }}>
              <Zap size={18} />Buy Now
            </button>
          </div>

          {/* Perks */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.5rem" }}>
            {[["Free Delivery",   <Truck size={14}/>],
              ["10-Day Returns",  <RotateCcw size={14}/>],
              ["1 Year Warranty", <Shield size={14}/>],
              ["COD Available",   <Package size={14}/>]].map(([text, icon]) => (
              <div key={text} style={{ display:"flex", alignItems:"center", gap:"0.5rem", background:"#111827", borderRadius:"0.5rem", padding:"0.5rem 0.75rem", fontSize:"0.78rem", color:"#9ca3af" }}>
                <span style={{ color:"#9333ea" }}>{icon}</span>{text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background:"#111827", borderRadius:"1rem", padding:"1.5rem", marginBottom:"3rem", border:"1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display:"flex", gap:"0.25rem", marginBottom:"1.25rem", borderBottom:"1px solid rgba(255,255,255,0.08)", paddingBottom:"0.75rem" }}>
          {["description","features","reviews"].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding:"0.5rem 1.25rem", border:"none", borderRadius:"0.5rem", cursor:"pointer", textTransform:"capitalize", fontSize:"0.85rem", fontWeight:500, background: tab===t ? "#9333ea" : "transparent", color: tab===t ? "white" : "#6b7280", transition:"all 0.2s" }}>
              {t}
            </button>
          ))}
        </div>

        {tab === "description" && (
          <p style={{ color:"#d1d5db", lineHeight:1.8, fontSize:"0.9rem" }}>
            {product.description || "No description available."}
          </p>
        )}

        {tab === "features" && (
          <ul style={{ color:"#d1d5db", lineHeight:2, fontSize:"0.9rem", listStyle:"none" }}>
            <li>• Brand: {product.brand || "—"}</li>
            <li>• Category: {product.category_name || "—"}</li>
            <li>• Rating: {product.rating_avg}/5 from {product.rating_count?.toLocaleString()} buyers</li>
            <li>• Stock: {product.stock} units available</li>
            {tags.map((tag) => (
              <li key={tag} style={{ textTransform:"capitalize" }}>• {tag}</li>
            ))}
          </ul>
        )}

        {tab === "reviews" && (
          <div>
            {product.rating_count > 0 ? (
              <p style={{ color:"#6b7280" }}>
                {product.rating_count} reviews · Average: {product.rating_avg}/5
              </p>
            ) : (
              <p style={{ color:"#6b7280" }}>No reviews yet. Be the first to review!</p>
            )}
          </div>
        )}
      </div>

      {/* ML Recommendation sections */}
      {fbt.length > 0 && (
        <ProductRow title="🛒 Frequently Bought Together" products={fbt}     accent="#f97316" recType="frequently_bought" />
      )}
      {similar.length > 0 && (
        <ProductRow title="🔍 Similar Products"           products={similar} accent="#9333ea" recType="similar" />
      )}
      {recentlyV.length > 0 && user && (
        <ProductRow title="🕑 Recently Viewed"            products={recentlyV} accent="#6b7280" recType="recently_viewed" />
      )}
    </div>
  );
}
