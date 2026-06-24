import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer style={{ background:"#0d0d1a", borderTop:"1px solid rgba(147,51,234,0.15)",
                     marginTop:"4rem", padding:"3rem 0 1.5rem" }}>
      <div className="page-container">
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(160px,1fr))", gap:"2rem", marginBottom:"2rem" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1rem" }}>
              <div style={{ width:32, height:32, background:"linear-gradient(135deg,#9333ea,#f97316)", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"Syne,sans-serif", fontWeight:800, color:"white" }}>N</div>
              <span style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:"1.1rem", color:"white" }}>NexMart</span>
            </div>
            <p style={{ color:"#6b7280", fontSize:"0.8rem", lineHeight:1.6 }}>India's most innovative ecommerce platform with AI-powered recommendations.</p>
          </div>
          {[
            { title:"Shop",    links:[["Home","/"],["Products","/products"],["Cart","/cart"],["Orders","/orders"]] },
            { title:"Account", links:[["Login","/login"],["Register","/register"],["Profile","/profile"],["Forgot Password","/forgot-password"]] },
            { title:"Seller",  links:[["Seller Login","/seller/login"],["Dashboard","/seller/dashboard"],["Add Product","/seller/add-product"],["Analytics","/seller/analytics"]] },
          ].map((sec) => (
            <div key={sec.title}>
              <h4 style={{ fontFamily:"Syne,sans-serif", fontWeight:700, marginBottom:"0.75rem", color:"white", fontSize:"0.9rem" }}>{sec.title}</h4>
              <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
                {sec.links.map(([label, href]) => (
                  <Link key={label} to={href}
                    style={{ color:"#6b7280", textDecoration:"none", fontSize:"0.82rem", transition:"color 0.2s" }}
                    onMouseEnter={(e) => e.currentTarget.style.color = "#a855f7"}
                    onMouseLeave={(e) => e.currentTarget.style.color = "#6b7280"}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:"1.25rem", display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:"0.5rem" }}>
          <p style={{ color:"#4b5563", fontSize:"0.78rem" }}>© 2024 NexMart. All rights reserved.</p>
          <p style={{ color:"#4b5563", fontSize:"0.78rem" }}>Made with ❤️ in India</p>
        </div>
      </div>
    </footer>
  );
}
