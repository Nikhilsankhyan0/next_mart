const axios = require("axios");
require("dotenv").config();

const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:5001";

const mlClient = axios.create({ baseURL:ML_URL, timeout:8000, headers:{"Content-Type":"application/json"} });

const proxy = async (path, params={}) => {
  try {
    const res = await mlClient.get(path, { params });
    return { success:true, data: res.data };
  } catch(e) {
    if (e.code==="ECONNREFUSED") return { success:false, error:"ML service unavailable.", status:503 };
    if (e.code==="ECONNABORTED") return { success:false, error:"ML service timeout.",     status:504 };
    return { success:false, error: e.response?.data?.error||"ML error.", status: e.response?.status||500 };
  }
};

const mlService = {
  health:              ()             => proxy("/health"),
  getSimilar:          (id, n=8)      => proxy(`/recommend/similar/${id}`,           { top_n:n }),
  getFrequentlyBought: (id, n=5)      => proxy(`/recommend/frequently-bought/${id}`, { top_n:n }),
  getPersonalized:     (uid, n=12)    => proxy(`/recommend/user/${uid}`,             { top_n:n }),
  getRecentlyViewed:   (uid, n=8)     => proxy(`/recommend/recently-viewed/${uid}`,  { top_n:n }),
  getTrending:         (n=10, cat=null) => proxy("/recommend/trending", { top_n:n, ...(cat&&{category:cat}) }),
  getDeals:            (n=10)         => proxy("/recommend/deals",                   { top_n:n }),
  track: async (userId, productId, action, recType="direct") => {
    try {
      await mlClient.post("/recommend/track", { user_id:userId, product_id:parseInt(productId), action, rec_type:recType });
    } catch(_) {}
  },
};

module.exports = mlService;
