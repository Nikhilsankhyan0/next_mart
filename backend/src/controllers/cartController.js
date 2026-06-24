const { pool } = require("../config/db");
const { success, error, asyncHandler } = require("../utils/response");

const CART_SQL = `
  SELECT c.id, c.quantity, c.added_at,
         p.id AS product_id, p.name, p.price, p.original_price, p.stock, p.brand,
         (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image,
         s.store_name AS seller_name
  FROM cart c
  JOIN products p ON p.id = c.product_id
  JOIN sellers  s ON s.id = p.seller_id
  WHERE c.user_id = ? AND p.is_active = 1
  ORDER BY c.added_at DESC
`;

// ── Get cart ───────────────────────────────────────────────
exports.getCart = asyncHandler(async (req, res) => {
  const [items] = await pool.execute(CART_SQL, [req.user.id]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const savings  = items.reduce((sum, i) => sum + (i.original_price - i.price) * i.quantity, 0);
  const delivery = subtotal >= 499 ? 0 : 49;

  return success(res, {
    items,
    summary: {
      item_count: items.length,
      units: items.reduce((s, i) => s + i.quantity, 0),
      subtotal: parseFloat(subtotal.toFixed(2)),
      savings: parseFloat(savings.toFixed(2)),
      delivery_fee: delivery,
      total: parseFloat((subtotal + delivery).toFixed(2)),
    },
  });
});

// ── Add / update cart item ─────────────────────────────────
exports.addToCart = asyncHandler(async (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  const user_id = req.user.id;

  // Validate product exists and has stock
  const [prod] = await pool.execute(
    "SELECT id, name, stock, is_active FROM products WHERE id = ? AND is_active = 1",
    [product_id]
  );
  if (!prod.length) return error(res, "Product not found.", 404);
  if (prod[0].stock < quantity) {
    return error(res, `Only ${prod[0].stock} unit(s) available.`, 400);
  }

  // Upsert cart item
  await pool.execute(
    `INSERT INTO cart (user_id, product_id, quantity)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [user_id, product_id, quantity]
  );

  // Ensure quantity doesn't exceed stock
  await pool.execute(
    `UPDATE cart SET quantity = LEAST(quantity, ?)
     WHERE user_id = ? AND product_id = ?`,
    [prod[0].stock, user_id, product_id]
  );

  const [items] = await pool.execute(CART_SQL, [user_id]);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return success(res, {
    items,
    summary: {
      item_count: items.length,
      subtotal: parseFloat(subtotal.toFixed(2)),
      delivery_fee: subtotal >= 499 ? 0 : 49,
      total: parseFloat((subtotal + (subtotal >= 499 ? 0 : 49)).toFixed(2)),
    },
  }, "Item added to cart.", 200);
});

// ── Update quantity ────────────────────────────────────────
exports.updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { product_id } = req.params;

  if (quantity <= 0) {
    // Remove item
    await pool.execute(
      "DELETE FROM cart WHERE user_id = ? AND product_id = ?",
      [req.user.id, product_id]
    );
    return success(res, null, "Item removed from cart.");
  }

  // Check stock
  const [prod] = await pool.execute(
    "SELECT stock FROM products WHERE id = ?", [product_id]
  );
  if (!prod.length) return error(res, "Product not found.", 404);
  if (prod[0].stock < quantity) {
    return error(res, `Only ${prod[0].stock} unit(s) available.`, 400);
  }

  const [result] = await pool.execute(
    "UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?",
    [quantity, req.user.id, product_id]
  );
  if (!result.affectedRows) return error(res, "Item not in cart.", 404);

  const [items] = await pool.execute(CART_SQL, [req.user.id]);
  return success(res, { items }, "Cart updated.");
});

// ── Remove item ────────────────────────────────────────────
exports.removeFromCart = asyncHandler(async (req, res) => {
  const [result] = await pool.execute(
    "DELETE FROM cart WHERE user_id = ? AND product_id = ?",
    [req.user.id, req.params.product_id]
  );
  if (!result.affectedRows) return error(res, "Item not in cart.", 404);
  return success(res, null, "Item removed from cart.");
});

// ── Clear cart ─────────────────────────────────────────────
exports.clearCart = asyncHandler(async (req, res) => {
  await pool.execute("DELETE FROM cart WHERE user_id = ?", [req.user.id]);
  return success(res, null, "Cart cleared.");
});

// ── Wishlist ───────────────────────────────────────────────
exports.getWishlist = asyncHandler(async (req, res) => {
  const [items] = await pool.execute(
    `SELECT w.added_at,
            p.id AS product_id, p.name, p.price, p.original_price, p.brand, p.rating_avg, p.stock,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image
     FROM wishlist w
     JOIN products p ON p.id = w.product_id
     WHERE w.user_id = ? AND p.is_active = 1
     ORDER BY w.added_at DESC`,
    [req.user.id]
  );
  return success(res, { items, count: items.length });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const { product_id } = req.body;

  const [existing] = await pool.execute(
    "SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?",
    [req.user.id, product_id]
  );

  if (existing.length) {
    await pool.execute(
      "DELETE FROM wishlist WHERE user_id = ? AND product_id = ?",
      [req.user.id, product_id]
    );
    return success(res, { wishlisted: false }, "Removed from wishlist.");
  }

  await pool.execute(
    "INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)",
    [req.user.id, product_id]
  );
  return success(res, { wishlisted: true }, "Added to wishlist.");
});
