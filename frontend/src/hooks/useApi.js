/**
 * Custom React Hooks for API data fetching
 * ──────────────────────────────────────────
 * useProducts    — fetch product list with filters
 * useProduct     — fetch single product
 * useRecommend   — fetch any recommendation type
 * useSellerDashboard — seller analytics data
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { productsApi, recommendApi, analyticsApi } from "../api";
import { useAuth } from "../context/AuthContext";

// ── Generic async state hook ──────────────────────────────────
export function useAsync(asyncFn, deps = []) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!asyncFn) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    asyncFn()
      .then((result) => {
        if (!cancelled && mounted.current) {
          setData(result);
        }
      })
      .catch((err) => {
        if (!cancelled && mounted.current) {
          setError(err.message || "An error occurred");
        }
      })
      .finally(() => {
        if (!cancelled && mounted.current) {
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error };
}

// ── Product list with filters ─────────────────────────────────
export function useProducts(params = {}) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  // Stringify params for dependency comparison
  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    productsApi.list(params)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load products");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [paramsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    products:   data?.data     || [],
    total:      data?.pagination?.total || 0,
    pagination: data?.pagination || {},
    loading,
    error,
  };
}

// ── Single product by ID ──────────────────────────────────────
export function useProduct(id) {
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    productsApi.getOne(id)
      .then((res) => {
        if (!cancelled) {
          setProduct(res.data?.product || res.data || null);
          setError(null);
          // Track view for recommendation engine (non-blocking)
          if (user?.id) {
            recommendApi.track(id, "view", "direct").catch(() => {});
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Product not found");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [id, user?.id]);

  return { product, loading, error };
}

// ── Recommendation hook ───────────────────────────────────────
export function useRecommend(type, id = null, options = {}) {
  const { user } = useAuth();
  const topN = options.topN || 8;
  const [recommendations, setRecs]    = useState([]);
  const [loading,         setLoading] = useState(false);
  const [error,           setError]   = useState(null);

  useEffect(() => {
    // Decide if we should skip the fetch
    const needsUser    = ["personalized","recently-viewed"].includes(type);
    const needsProduct = ["similar","frequently-bought"].includes(type);

    if (needsUser    && !user?.id)          return;
    if (needsProduct && !id)                return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetch = async () => {
      try {
        let result;
        switch (type) {
          case "similar":
            result = await recommendApi.similar(id, topN);
            return result?.recommendations || result?.data?.recommendations || [];
          case "frequently-bought":
            result = await recommendApi.frequentlyBought(id, topN);
            return result?.recommendations || result?.data?.recommendations || [];
          case "personalized":
            result = await recommendApi.forUser(user.id, topN);
            return result?.recommendations || result?.data?.recommendations || [];
          case "recently-viewed":
            result = await recommendApi.recentlyViewed(user.id, topN);
            return result?.recently_viewed  || result?.data?.recently_viewed  || [];
          case "trending":
            result = await recommendApi.trending(topN, options.category);
            return result?.recommendations || result?.data?.recommendations || [];
          case "deals":
            result = await recommendApi.deals(topN);
            return result?.recommendations || result?.data?.recommendations || [];
          default:
            return [];
        }
      } catch (err) {
        throw err;
      }
    };

    fetch()
      .then((recs) => {
        if (!cancelled) setRecs(recs);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setRecs([]); // empty on error — don't crash the page
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [type, id, topN, user?.id, options.category]); // eslint-disable-line react-hooks/exhaustive-deps

  return { recommendations, loading, error };
}

// ── Seller dashboard data ─────────────────────────────────────
export function useSellerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [revenue,   setRevenue]   = useState(null);
  const [topProds,  setTopProds]  = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.allSettled([
      analyticsApi.getDashboard(),
      analyticsApi.getRevenueChart(6),
      analyticsApi.getTopProducts(5),
    ]).then(([dash, rev, top]) => {
      if (cancelled) return;
      if (dash.status === "fulfilled") setDashboard(dash.value?.data);
      if (rev.status  === "fulfilled") setRevenue(rev.value?.data);
      if (top.status  === "fulfilled") setTopProds(top.value?.data?.products || []);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, []);

  return { dashboard, revenue, topProds, loading };
}
