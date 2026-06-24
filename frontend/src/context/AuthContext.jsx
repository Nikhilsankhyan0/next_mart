/**
 * AuthContext — manages user and seller login state
 * ──────────────────────────────────────────────────
 * Persists tokens and user info in localStorage.
 * Both user and seller auth are handled here.
 */

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { authApi, sellerAuthApi } from "../api";

const AuthContext = createContext(null);

// ── Storage keys ──────────────────────────────────────────────
const K = {
  token:       "nexmart_token",
  refresh:     "nexmart_refresh",
  user:        "nexmart_user",
  sellerToken: "nexmart_seller_token",
  seller:      "nexmart_seller",
};

const save   = (key, val)  => localStorage.setItem(key, JSON.stringify(val));
const load   = (key)       => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw === "undefined" || raw === "null") return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};
const remove = (...keys)   => keys.forEach((k) => localStorage.removeItem(k));

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [seller,  setSeller]  = useState(null);
  // loading starts true: we haven't finished checking localStorage yet.
  // Route guards must wait for this to become false before deciding
  // whether to redirect — otherwise a hard refresh can briefly look
  // "logged out" and bounce the user to /login or /seller/login.
  const [loading, setLoading] = useState(true);
  const [authErr, setAuthErr] = useState("");

  // ── Hydrate auth state from localStorage on first mount ───
  useEffect(() => {
    const storedUser   = load(K.user);
    const storedSeller = load(K.seller);
    const userToken     = localStorage.getItem(K.token);
    const sellerToken   = localStorage.getItem(K.sellerToken);

    // Defensive consistency check: only trust the stored user/seller
    // object if its matching token also exists. If one is present
    // without the other (corrupted write, partial logout, etc.),
    // treat it as logged out rather than silently failing later.
    setUser(userToken && storedUser ? storedUser : null);
    setSeller(sellerToken && storedSeller ? storedSeller : null);

    if ((storedUser && !userToken) || (storedSeller && !sellerToken)) {
      // Clean up inconsistent state so it doesn't keep tripping this check
      if (storedUser && !userToken)     remove(K.user);
      if (storedSeller && !sellerToken) remove(K.seller, K.sellerToken);
    }

    setLoading(false);
  }, []);

  // ── User: Login ───────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setAuthErr("");
    try {
      const res  = await authApi.login(email, password);
      const data = res.data || res;
      const u    = data.user;
      const at   = data.accessToken;
      const rt   = data.refreshToken;

      localStorage.setItem(K.token,   at);
      if (rt) localStorage.setItem(K.refresh, rt);
      save(K.user, u);
      setUser(u);
      return { success: true, user: u };
    } catch (err) {
      const msg = err.message || "Login failed";
      setAuthErr(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // ── User: Register ────────────────────────────────────────
  const register = useCallback(async (formData) => {
    setLoading(true);
    setAuthErr("");
    try {
      const res  = await authApi.register(formData);
      const data = res.data || res;
      const u    = data.user;
      const at   = data.accessToken;
      const rt   = data.refreshToken;

      localStorage.setItem(K.token,   at);
      if (rt) localStorage.setItem(K.refresh, rt);
      save(K.user, u);
      setUser(u);
      return { success: true, user: u };
    } catch (err) {
      const msg = err.message || "Registration failed";
      setAuthErr(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // ── User: Logout ──────────────────────────────────────────
  const logout = useCallback(async () => {
    remove(K.token, K.refresh, K.user);
    setUser(null);
  }, []);

  // ── User: Refresh profile from server ────────────────────
  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.getProfile();
      const u   = res.data?.user || res.data;
      if (u) { save(K.user, u); setUser(u); }
    } catch (_) { /* token expired — will redirect on next API call */ }
  }, []);

  // ── Seller: Login ─────────────────────────────────────────
  const sellerLogin = useCallback(async (email, password) => {
    setLoading(true);
    setAuthErr("");
    try {
      const res  = await sellerAuthApi.login(email, password);
      const data = res.data || res;
      const s    = data.seller;
      const at   = data.accessToken;
      const rt   = data.refreshToken;

      // Store seller token AND set as main token so API calls work
      localStorage.setItem(K.sellerToken, at);
      localStorage.setItem(K.token,       at);  // <-- important
      if (rt) localStorage.setItem(K.refresh, rt);
      save(K.seller, s);
      setSeller(s);
      return { success: true, seller: s };
    } catch (err) {
      const msg = err.message || "Seller login failed";
      setAuthErr(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Seller: Register ──────────────────────────────────────
  const sellerRegister = useCallback(async (formData) => {
    setLoading(true);
    setAuthErr("");
    try {
      const res  = await sellerAuthApi.register(formData);
      const data = res.data || res;
      const s    = data.seller;
      const at   = data.accessToken;

      localStorage.setItem(K.sellerToken, at);
      localStorage.setItem(K.token,       at);
      save(K.seller, s);
      setSeller(s);
      return { success: true, seller: s };
    } catch (err) {
      const msg = err.message || "Seller registration failed";
      setAuthErr(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Seller: Logout ────────────────────────────────────────
  const sellerLogout = useCallback(async () => {
    remove(K.sellerToken, K.seller, K.token, K.refresh);
    setSeller(null);
  }, []);

  const refreshSeller = useCallback(async () => {
    try {
      const res = await sellerAuthApi.getProfile();
      const s   = res.data?.seller || res.data;
      if (s) { save(K.seller, s); setSeller(s); }
    } catch (_) {}
  }, []);

  return (
    <AuthContext.Provider value={{
      // User
      user,
      isLoggedIn:      !!user,
      login,
      register,
      logout,
      refreshUser,
      // Seller
      seller,
      isSellerLoggedIn: !!seller,
      sellerLogin,
      sellerRegister,
      sellerLogout,
      refreshSeller,
      // Shared
      loading,
      authErr,
      setAuthErr,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
