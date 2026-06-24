/**
 * ProductCard — wired to cart API and recommendation tracking
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, ShoppingCart, Heart, Zap } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { recommendApi } from "../../api";

const UPLOAD_URL = import.meta.env.VITE_UPLOAD_URL || "http://localhost:5000/uploads";

function getImage(product) {
  if (product.image && product.image.startsWith("http")) return product.image;
  if (product.image) return `${UPLOAD_URL}/products/${product.image}`;
  return `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop`;
}

export default function ProductCard({ product, recType = "direct" }) {
  const { addToCart } = useCart();
  const [wishlisted, setWishlisted] = useState(false);
  const [added,      setAdded]      = useState(false);
  const [adding,     setAdding]     = useState(false);

  const pid      = product.product_id || product.id;
  const discount = product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (adding) return;
    setAdding(true);
    const res = await addToCart({ product_id: pid, ...product }, 1);
    if (res?.success !== false) {
      setAdded(true);
      recommendApi.track(pid, "add_to_cart", recType);
      setTimeout(() => setAdded(false), 1800);
    }
    setAdding(false);
  };

  const handleClick = () => {
    recommendApi.track(pid, "click", recType);
  };

  return (
    <div className="card-hover" style={{
      background:"#111827", borderRadius:"0.875rem", overflow:"hidden",
      border:"1px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column",
      position:"relative",
    }}>
      {/* Wishlist btn */}
      <button onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted); }}
        style={{ position:"absolute", top:10, right:10, zIndex:2, background:"rgba(0,0,0,0.5)",
                 border:"none", borderRadius:"50%", width:32, height:32,
                 display:"flex", alignItems:"center", justifyContent:"center",
                 cursor:"pointer" }}>
        <Heart size={15} fill={wishlisted ? "#f97316" : "none"} color={wishlisted ? "#f97316" : "#9ca3af"} />
      </button>

      {/* Discount badge */}
      {discount > 0 && (
        <div style={{ position:"absolute", top:10, left:10, zIndex:2, background:"#f97316",
                      color:"white", fontSize:"0.7rem", fontWeight:700,
                      padding:"0.2rem 0.5rem", borderRadius:"0.375rem" }}>
          {discount}% OFF
        </div>
      )}

      <Link to={`/product/${pid}`} onClick={handleClick} style={{ textDecoration:"none", color:"inherit" }}>
        {/* Image */}
        <div style={{ aspectRatio:"1", overflow:"hidden", background:"#1a1a2e" }}>
          <img src={getImage(product)} alt={product.name}
            style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform 0.4s ease" }}
            onMouseEnter={(e) => e.target.style.transform = "scale(1.07)"}
            onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"; }} />
        </div>

        {/* Info */}
        <div style={{ padding:"0.875rem" }}>
          <p style={{ color:"#6b7280", fontSize:"0.72rem", marginBottom:"0.25rem",
                      textTransform:"uppercase", letterSpacing:"0.05em" }}>{product.brand}</p>
          <p style={{ color:"#e5e7eb", fontSize:"0.875rem", fontWeight:500, lineHeight:1.4,
                      marginBottom:"0.5rem", display:"-webkit-box",
                      WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
            {product.name}
          </p>

          {/* Rating */}
          <div style={{ display:"flex", alignItems:"center", gap:"0.35rem", marginBottom:"0.625rem" }}>
            <div style={{ display:"flex", alignItems:"center", gap:"0.2rem",
                          background:"#14532d", padding:"0.15rem 0.4rem", borderRadius:"0.25rem" }}>
              <Star size={11} fill="#22c55e" color="#22c55e" />
              <span style={{ color:"#22c55e", fontSize:"0.72rem", fontWeight:600 }}>
                {product.rating_avg || product.rating || 0}
              </span>
            </div>
            {(product.rating_count || product.reviews) && (
              <span style={{ color:"#6b7280", fontSize:"0.72rem" }}>
                ({(product.rating_count || product.reviews)?.toLocaleString()})
              </span>
            )}
          </div>

          {/* Price */}
          <div style={{ display:"flex", alignItems:"baseline", gap:"0.5rem" }}>
            <span style={{ fontFamily:"Syne,sans-serif", fontWeight:700, fontSize:"1.1rem", color:"white" }}>
              ₹{Number(product.price).toLocaleString()}
            </span>
            {discount > 0 && (
              <span style={{ color:"#6b7280", fontSize:"0.78rem", textDecoration:"line-through" }}>
                ₹{Number(product.original_price).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Action buttons */}
      <div style={{ padding:"0 0.875rem 0.875rem", display:"flex", gap:"0.5rem", marginTop:"auto" }}>
        <button onClick={handleAddToCart}
          disabled={!product.stock || adding}
          style={{
            flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:"0.4rem",
            background: added ? "#14532d" : (product.stock === 0 ? "#1f2937" : "#9333ea"),
            color: product.stock === 0 ? "#6b7280" : "white",
            border:"none", borderRadius:"0.5rem", padding:"0.5rem",
            fontSize:"0.8rem", fontWeight:500,
            cursor: product.stock > 0 ? "pointer" : "not-allowed",
            transition:"all 0.2s",
          }}>
          <ShoppingCart size={14} />
          {product.stock === 0 ? "Out of Stock" : added ? "Added!" : adding ? "..." : "Add to Cart"}
        </button>
        <Link to={`/product/${pid}`} onClick={handleClick}
          style={{ display:"flex", alignItems:"center", justifyContent:"center",
                   background:"#f97316", color:"white", border:"none",
                   borderRadius:"0.5rem", padding:"0.5rem 0.75rem",
                   textDecoration:"none", transition:"background 0.2s" }}
          onMouseEnter={(e) => e.currentTarget.style.background = "#ea580c"}
          onMouseLeave={(e) => e.currentTarget.style.background = "#f97316"}>
          <Zap size={14} />
        </Link>
      </div>
    </div>
  );
}
