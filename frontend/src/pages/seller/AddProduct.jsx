import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, CheckCircle, AlertCircle } from "lucide-react";
import SellerLayout from "../../components/seller/SellerLayout";
import { productsApi } from "../../api";

const CATEGORIES = ["Electronics","Fashion","Home & Kitchen","Books","Sports","Beauty","Toys","Automotive"];

export default function AddProduct() {
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ name:"", brand:"", category_id:"1", price:"", original_price:"", stock:"", description:"", tags:"" });
  const [images,  setImages]  = useState([]);
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiErr,  setApiErr]  = useState("");

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: "" }); };

  const validate = () => {
    const e = {};
    if (!form.name.trim())          e.name           = "Product name is required";
    if (!form.price || form.price <= 0) e.price      = "Valid price is required";
    if (!form.original_price || form.original_price <= 0) e.original_price = "MRP is required";
    if (parseFloat(form.price) > parseFloat(form.original_price)) e.price = "Selling price cannot exceed MRP";
    if (!form.stock || form.stock < 0) e.stock       = "Stock quantity is required";
    if (!form.description.trim())   e.description    = "Description is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiErr("");
    if (!validate()) return;
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      images.forEach((img) => fd.append("images", img));
      await productsApi.create(fd);
      setSuccess(true);
      setTimeout(() => navigate("/seller/products"), 2000);
    } catch (err) {
      setApiErr(err.message || "Failed to create product. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const discount = form.price && form.original_price
    ? Math.max(0, Math.round(((form.original_price - form.price) / form.original_price) * 100))
    : 0;

  if (success) return (
    <SellerLayout>
      <div style={{ padding: "4rem 2rem", textAlign: "center" }}>
        <CheckCircle size={56} color="#22c55e" style={{ margin: "0 auto 1rem" }} />
        <h2 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>Product Listed!</h2>
        <p style={{ color: "#6b7280" }}>Redirecting to manage products...</p>
      </div>
    </SellerLayout>
  );

  return (
    <SellerLayout>
      <div style={{ padding: "2rem", maxWidth: 760 }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Add New Product</h1>
          <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>Fill in the details to list your product on NexMart</p>
        </div>

        {apiErr && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "0.75rem", padding: "0.875rem 1rem", marginBottom: "1.25rem" }}>
            <AlertCircle size={16} color="#f87171" />
            <span style={{ color: "#f87171", fontSize: "0.875rem" }}>{apiErr}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Image Upload */}
          <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1.5rem" }}>
            <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}>Product Images</h2>
            <label style={{ display: "block", border: "2px dashed rgba(147,51,234,0.3)", borderRadius: "0.875rem", padding: "2rem", textAlign: "center", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#9333ea"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(147,51,234,0.3)"}>
              <input type="file" multiple accept="image/*" style={{ display: "none" }} onChange={(e) => setImages([...e.target.files])} />
              <Upload size={32} color="#6b7280" style={{ margin: "0 auto 0.75rem" }} />
              <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>{images.length > 0 ? `${images.length} image(s) selected` : "Click to upload images (PNG, JPG, up to 5MB)"}</p>
            </label>
          </div>

          {/* Basic Info */}
          <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1.5rem" }}>
            <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}>Basic Information</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              {/* Product Name */}
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Product Name *</label>
                <input value={form.name} onChange={set("name")} placeholder="e.g. Sony WH-1000XM5 Wireless Headphones" className={`input-field ${errors.name ? "error" : ""}`} />
                {errors.name && <p className="field-error"><AlertCircle size={12} />{errors.name}</p>}
              </div>
              {/* Brand */}
              <div>
                <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Brand</label>
                <input value={form.brand} onChange={set("brand")} placeholder="e.g. Sony" className="input-field" />
              </div>
              {/* Category */}
              <div>
                <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Category *</label>
                <select value={form.category_id} onChange={set("category_id")} className="input-field">
                  {CATEGORIES.map((cat, i) => <option key={cat} value={i + 1}>{cat}</option>)}
                </select>
              </div>
              {/* Description */}
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Description *</label>
                <textarea value={form.description} onChange={set("description")} placeholder="Describe your product in detail..." rows={4} className={`input-field ${errors.description ? "error" : ""}`} style={{ resize: "vertical" }} />
                {errors.description && <p className="field-error"><AlertCircle size={12} />{errors.description}</p>}
              </div>
              {/* Tags */}
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>Tags (comma separated)</label>
                <input value={form.tags} onChange={set("tags")} placeholder="wireless, audio, premium, bluetooth" className="input-field" />
              </div>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div style={{ background: "#111827", borderRadius: "1rem", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.06)", marginBottom: "1.5rem" }}>
            <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: "1rem", marginBottom: "1.25rem" }}>Pricing & Inventory</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
              {[["Selling Price (₹) *", "price", "24999"], ["MRP / Original Price (₹) *", "original_price", "34999"], ["Stock Quantity *", "stock", "100"]].map(([label, key, ph]) => (
                <div key={key}>
                  <label style={{ display: "block", color: "#9ca3af", fontSize: "0.8rem", marginBottom: "0.4rem" }}>{label}</label>
                  <input type="number" min="0" value={form[key]} onChange={set(key)} placeholder={ph} className={`input-field ${errors[key] ? "error" : ""}`} />
                  {errors[key] && <p className="field-error"><AlertCircle size={12} />{errors[key]}</p>}
                </div>
              ))}
            </div>
            {discount > 0 && (
              <div style={{ marginTop: "0.875rem", padding: "0.75rem 1rem", background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "0.625rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircle size={15} color="#22c55e" />
                <span style={{ color: "#22c55e", fontSize: "0.82rem" }}>Discount: {discount}% off — Great deal for buyers!</span>
              </div>
            )}
          </div>

          {/* Submit */}
          <div style={{ display: "flex", gap: "1rem" }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ padding: "0.875rem 2.5rem", fontSize: "0.95rem" }}>
              {loading ? "Listing Product..." : "List Product"}
            </button>
            <button type="button" onClick={() => navigate("/seller/products")} className="btn-outline" style={{ padding: "0.875rem 2rem" }}>Cancel</button>
          </div>
        </form>
      </div>
    </SellerLayout>
  );
}
