/**
 * ProductRow — horizontal scrollable product section
 * Tracks recommendation impressions and clicks via ML service.
 */

import { useEffect } from "react";
import ProductCard from "./ProductCard";
import { recommendApi } from "../../api";

export default function ProductRow({ title, products = [], accent = "#9333ea", recType = "direct" }) {
  // Track impressions for every product shown
  useEffect(() => {
    if (!products.length) return;
    products.forEach((p) => {
      recommendApi.track(p.product_id, "impression", recType);
    });
  }, [products, recType]);

  if (!products.length) return null;

  return (
    <section style={{ marginBottom: "3rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"1.25rem" }}>
        <div style={{ width:4, height:24, background: accent, borderRadius:2 }} />
        <h2 className="section-title">{title}</h2>
        <span style={{ color:"#6b7280", fontSize:"0.8rem", marginLeft:"auto" }}>{products.length} items</span>
      </div>
      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))",
        gap:"1.25rem",
      }}>
        {products.map((p) => (
          <ProductCard key={p.product_id} product={p} recType={recType} />
        ))}
      </div>
    </section>
  );
}
