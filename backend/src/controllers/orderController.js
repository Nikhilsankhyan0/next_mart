const { pool } = require("../config/db");
const { success, error, paginated, asyncHandler } = require("../utils/response");
const { generateOrderNumber } = require("../utils/helpers");
const { sendOrderConfirmationEmail } = require("../utils/email");

// ── Place order (COD) ──────────────────────────────────────
exports.placeOrder = asyncHandler(async (req, res) => {
  const { address_id, address, payment_method = "COD", notes } = req.body;
  const user_id = req.user.id;

  // Fetch cart
  const [cartItems] = await pool.execute(
    `SELECT c.quantity, p.id AS product_id, p.name, p.price, p.stock, p.seller_id,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image
     FROM cart c
     JOIN products p ON p.id = c.product_id AND p.is_active = 1
     WHERE c.user_id = ?`,
    [user_id]
  );

  if (!cartItems.length) return error(res, "Cart is empty.", 400);

  // Check stock for all items
  for (const item of cartItems) {
    if (item.stock < item.quantity) {
      return error(res, `"${item.name}" has insufficient stock (${item.stock} left).`, 400);
    }
  }

  // Resolve address
  let addressSnapshot;
  if (address_id) {
    const [addr] = await pool.execute(
      "SELECT * FROM addresses WHERE id = ? AND user_id = ?",
      [address_id, user_id]
    );
    if (!addr.length) return error(res, "Address not found.", 404);
    addressSnapshot = addr[0];
  } else if (address && typeof address === "object") {
    addressSnapshot = address;
  } else {
    return error(res, "Delivery address is required.", 400);
  }

  // Compute totals
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery_fee = subtotal >= 499 ? 0 : 49;
  const total = parseFloat((subtotal + delivery_fee).toFixed(2));
  const order_number = generateOrderNumber();

  // Begin transaction
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Create order
    const [orderResult] = await conn.execute(
      `INSERT INTO orders (order_number, user_id, address_id, subtotal, delivery_fee, total, payment_method, address_snapshot)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [order_number, user_id, address_id || null, subtotal.toFixed(2), delivery_fee, total,
       payment_method, JSON.stringify(addressSnapshot)]
    );
    const order_id = orderResult.insertId;

    // Insert order items + deduct stock + update total_sold
    for (const item of cartItems) {
      await conn.execute(
        `INSERT INTO order_items (order_id, product_id, seller_id, name, image, price, quantity, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [order_id, item.product_id, item.seller_id, item.name, item.image,
         item.price, item.quantity, (item.price * item.quantity).toFixed(2)]
      );

      await conn.execute(
        "UPDATE products SET stock = stock - ?, total_sold = total_sold + ? WHERE id = ?",
        [item.quantity, item.quantity, item.product_id]
      );
    }

    // Update product_pairs (frequently bought together)
    if (cartItems.length > 1) {
      for (let i = 0; i < cartItems.length; i++) {
        for (let j = i + 1; j < cartItems.length; j++) {
          const [a, b] = [cartItems[i].product_id, cartItems[j].product_id].sort((x, y) => x - y);
          await conn.execute(
            `INSERT INTO product_pairs (product_a_id, product_b_id, co_purchase_cnt)
             VALUES (?, ?, 1)
             ON DUPLICATE KEY UPDATE co_purchase_cnt = co_purchase_cnt + 1`,
            [a, b]
          ).catch(() => {});
        }
      }
    }

    // Clear cart
    await conn.execute("DELETE FROM cart WHERE user_id = ?", [user_id]);

    await conn.commit();

    // Send confirmation email (non-blocking)
    sendOrderConfirmationEmail(req.user.email, req.user.name, { order_number, total })
      .catch(() => {});

    // Fetch the created order
    const [orders] = await conn.execute(
      "SELECT * FROM orders WHERE id = ?", [order_id]
    );

    return success(res, { order: orders[0], items: cartItems }, "Order placed successfully!", 201);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// ── My orders ──────────────────────────────────────────────
exports.getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset } = { page: 1, limit: 20, offset: 0, ...require("../utils/helpers").parsePagination(req.query) };

  const [countRows] = await pool.execute(
    "SELECT COUNT(*) as total FROM orders WHERE user_id = ?", [req.user.id]
  );

  const [orders] = await pool.execute(
    `SELECT id, order_number, subtotal, delivery_fee, total, payment_method,
            payment_status, status, placed_at, address_snapshot
     FROM orders WHERE user_id = ?
     ORDER BY placed_at DESC LIMIT ? OFFSET ?`,
    [req.user.id, limit, offset]
  );

  // Fetch items for each order
  const enriched = await Promise.all(orders.map(async (order) => {
    const [items] = await pool.execute(
      "SELECT product_id, name, image, price, quantity, subtotal, status FROM order_items WHERE order_id = ?",
      [order.id]
    );
    return { ...order, items };
  }));

  return paginated(res, enriched, countRows[0].total, page, limit);
});

// ── Get single order ───────────────────────────────────────
exports.getOrder = asyncHandler(async (req, res) => {
  const [orders] = await pool.execute(
    "SELECT * FROM orders WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id]
  );
  if (!orders.length) return error(res, "Order not found.", 404);

  const [items] = await pool.execute(
    "SELECT * FROM order_items WHERE order_id = ?", [orders[0].id]
  );

  return success(res, { order: { ...orders[0], items } });
});

// ── Cancel order ───────────────────────────────────────────
exports.cancelOrder = asyncHandler(async (req, res) => {
  const [orders] = await pool.execute(
    "SELECT id, status FROM orders WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id]
  );
  if (!orders.length) return error(res, "Order not found.", 404);

  const cancelable = ["placed", "confirmed"];
  if (!cancelable.includes(orders[0].status)) {
    return error(res, `Cannot cancel an order with status "${orders[0].status}".`, 400);
  }

  // Restore stock
  const [items] = await pool.execute(
    "SELECT product_id, quantity FROM order_items WHERE order_id = ?", [orders[0].id]
  );
  await Promise.all(items.map(item =>
    pool.execute(
      "UPDATE products SET stock = stock + ?, total_sold = GREATEST(0, total_sold - ?) WHERE id = ?",
      [item.quantity, item.quantity, item.product_id]
    )
  ));

  await pool.execute(
    "UPDATE orders SET status = 'cancelled' WHERE id = ?", [orders[0].id]
  );
  await pool.execute(
    "UPDATE order_items SET status = 'cancelled' WHERE order_id = ?", [orders[0].id]
  );

  return success(res, null, "Order cancelled.");
});

// ── Seller: get own orders ─────────────────────────────────
exports.getSellerOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset } = require("../utils/helpers").parsePagination(req.query);
  const { status } = req.query;

  let where = "oi.seller_id = ?";
  const params = [req.seller.id];

  if (status) { where += " AND o.status = ?"; params.push(status); }

  const [countRows] = await pool.execute(
    `SELECT COUNT(DISTINCT o.id) as total FROM orders o JOIN order_items oi ON oi.order_id = o.id WHERE ${where}`,
    params
  );

  const [orders] = await pool.execute(
    `SELECT o.id, o.order_number, o.total, o.status, o.payment_method, o.placed_at,
            u.name AS customer_name, u.email AS customer_email,
            COUNT(oi.id) AS item_count, SUM(oi.subtotal) AS seller_revenue
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     JOIN users u ON u.id = o.user_id
     WHERE ${where}
     GROUP BY o.id
     ORDER BY o.placed_at DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return paginated(res, orders, countRows[0].total, page, limit);
});

// ── Seller: update order item status ──────────────────────
exports.updateOrderItemStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ["shipped", "delivered", "cancelled", "returned"];
  if (!allowed.includes(status)) return error(res, "Invalid status.", 400);

  const [result] = await pool.execute(
    `UPDATE order_items SET status = ?
     WHERE order_id = ? AND seller_id = ?`,
    [status, req.params.orderId, req.seller.id]
  );
  if (!result.affectedRows) return error(res, "Order not found.", 404);

  return success(res, null, "Order status updated.");
});
