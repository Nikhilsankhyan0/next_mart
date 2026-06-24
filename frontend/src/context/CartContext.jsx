/**
 * CartContext — manages shopping cart state
 * ─────────────────────────────────────────
 * - Logged-in users: cart synced with backend MySQL
 * - Guest users: cart stored in localStorage
 * - Merges guest cart into backend on login
 */

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { cartApi } from "../api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const GUEST_KEY   = "nexmart_guest_cart";
const loadGuest   = () => { try { return JSON.parse(localStorage.getItem(GUEST_KEY) || "[]"); } catch { return []; } };
const saveGuest   = (c) => localStorage.setItem(GUEST_KEY, JSON.stringify(c));
const clearGuest  = ()  => localStorage.removeItem(GUEST_KEY);

// Compute summary from cart items
function computeSummary(items) {
  const subtotal    = items.reduce((s, i) => s + (Number(i.price) * i.quantity), 0);
  const savings     = items.reduce((s, i) => s + ((Number(i.original_price || i.price) - Number(i.price)) * i.quantity), 0);
  const delivery    = subtotal >= 499 ? 0 : (subtotal > 0 ? 49 : 0);
  return {
    subtotal:     parseFloat(subtotal.toFixed(2)),
    savings:      parseFloat(savings.toFixed(2)),
    delivery_fee: delivery,
    total:        parseFloat((subtotal + delivery).toFixed(2)),
    item_count:   items.length,
    units:        items.reduce((s, i) => s + i.quantity, 0),
  };
}

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const [cart,    setCart]    = useState([]);
  const [summary, setSummary] = useState({ subtotal:0, total:0, delivery_fee:0, savings:0, item_count:0, units:0 });
  const [loading, setLoading] = useState(false);

  // Update summary whenever cart changes
  const updateCart = useCallback((items) => {
    setCart(items);
    setSummary(computeSummary(items));
  }, []);

  // Load cart from backend or localStorage
  const loadCart = useCallback(async () => {
    if (isLoggedIn) {
      try {
        setLoading(true);
        const res   = await cartApi.get();
        const items = res?.data?.items || [];
        updateCart(items);
        if (res?.data?.summary) setSummary(res.data.summary);
      } catch (_) {
        updateCart([]);
      } finally {
        setLoading(false);
      }
    } else {
      const guest = loadGuest();
      updateCart(guest);
    }
  }, [isLoggedIn, updateCart]);

  // Reload cart when auth state changes
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // ── Add to cart ────────────────────────────────────────────
  const addToCart = useCallback(async (product, quantity = 1) => {
    const pid = product.product_id || product.id;
    if (!pid) return { success: false, error: "Invalid product" };

    if (isLoggedIn) {
      try {
        const res   = await cartApi.add(pid, quantity);
        const items = res?.data?.items || [];
        updateCart(items);
        if (res?.data?.summary) setSummary(res.data.summary);
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    } else {
      // Guest cart
      setCart((prev) => {
        const existing = prev.find((i) => i.product_id === pid);
        let updated;
        if (existing) {
          updated = prev.map((i) =>
            i.product_id === pid ? { ...i, quantity: i.quantity + quantity } : i
          );
        } else {
          updated = [...prev, {
            product_id:     pid,
            name:           product.name,
            price:          product.price,
            original_price: product.original_price || product.price,
            image:          product.image,
            brand:          product.brand,
            quantity,
          }];
        }
        saveGuest(updated);
        setSummary(computeSummary(updated));
        return updated;
      });
      return { success: true };
    }
  }, [isLoggedIn, updateCart]);

  // ── Update quantity ────────────────────────────────────────
  const updateQty = useCallback(async (productId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    if (isLoggedIn) {
      try {
        const res = await cartApi.update(productId, quantity);
        updateCart(res?.data?.items || []);
      } catch (_) {}
    } else {
      setCart((prev) => {
        const updated = prev.map((i) => i.product_id === productId ? { ...i, quantity } : i);
        saveGuest(updated);
        setSummary(computeSummary(updated));
        return updated;
      });
    }
  }, [isLoggedIn, updateCart]);

  // ── Remove from cart ───────────────────────────────────────
  const removeFromCart = useCallback(async (productId) => {
    if (isLoggedIn) {
      try {
        await cartApi.remove(productId);
        await loadCart();
      } catch (_) {}
    } else {
      setCart((prev) => {
        const updated = prev.filter((i) => i.product_id !== productId);
        saveGuest(updated);
        setSummary(computeSummary(updated));
        return updated;
      });
    }
  }, [isLoggedIn, loadCart]);

  // ── Clear cart ────────────────────────────────────────────
  const clearCart = useCallback(async () => {
    if (isLoggedIn) {
      try { await cartApi.clear(); } catch (_) {}
    }
    clearGuest();
    updateCart([]);
  }, [isLoggedIn, updateCart]);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart, summary, loading, cartCount,
      addToCart, updateQty, removeFromCart, clearCart, loadCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
};
