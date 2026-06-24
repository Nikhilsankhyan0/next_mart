export function ProductCardSkeleton() {
  return (
    <div style={{ background:"#111827", borderRadius:"0.875rem", overflow:"hidden",
                  border:"1px solid rgba(255,255,255,0.06)" }}>
      <div className="shimmer-bg" style={{ aspectRatio:"1" }} />
      <div style={{ padding:"0.875rem" }}>
        <div className="shimmer-bg" style={{ height:10, borderRadius:4, marginBottom:8, width:"40%" }} />
        <div className="shimmer-bg" style={{ height:14, borderRadius:4, marginBottom:6 }} />
        <div className="shimmer-bg" style={{ height:14, borderRadius:4, marginBottom:10, width:"70%" }} />
        <div className="shimmer-bg" style={{ height:10, borderRadius:4, marginBottom:8, width:"30%" }} />
        <div className="shimmer-bg" style={{ height:22, borderRadius:4, width:"50%" }} />
      </div>
      <div style={{ padding:"0 0.875rem 0.875rem", display:"flex", gap:"0.5rem" }}>
        <div className="shimmer-bg" style={{ flex:1, height:36, borderRadius:8 }} />
        <div className="shimmer-bg" style={{ width:36, height:36, borderRadius:8 }} />
      </div>
    </div>
  );
}

export function PageSkeleton({ count = 8 }) {
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))", gap:"1.25rem" }}>
      {Array.from({ length: count }).map((_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

export function TextSkeleton({ width = "100%", height = 16, radius = 4, mb = 8 }) {
  return (
    <div className="shimmer-bg"
      style={{ width, height, borderRadius: radius, marginBottom: mb }} />
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ display:"flex", gap:"1rem", alignItems:"center" }}>
          <div className="shimmer-bg" style={{ width:44, height:44, borderRadius:"0.5rem", flexShrink:0 }} />
          <div style={{ flex:1 }}>
            <div className="shimmer-bg" style={{ height:12, borderRadius:4, marginBottom:6, width:"60%" }} />
            <div className="shimmer-bg" style={{ height:10, borderRadius:4, width:"40%" }} />
          </div>
          <div className="shimmer-bg" style={{ width:80, height:24, borderRadius:"1rem" }} />
        </div>
      ))}
    </div>
  );
}
