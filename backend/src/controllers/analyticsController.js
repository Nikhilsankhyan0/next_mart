const { pool } = require("../config/db");
const { success, asyncHandler } = require("../utils/response");

// ── Seller dashboard summary ───────────────────────────────
exports.getDashboardSummary = asyncHandler(async (req, res) => {
  const seller_id = req.seller.id;

  // Total revenue & orders
  const [revenueRows] = await pool.execute(
    `SELECT
       COUNT(DISTINCT o.id)          AS total_orders,
       COALESCE(SUM(oi.subtotal), 0) AS total_revenue,
       COALESCE(SUM(oi.quantity), 0) AS total_units_sold
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE oi.seller_id = ? AND o.status != 'cancelled'`,
    [seller_id]
  );

  // This month stats
  const [monthRows] = await pool.execute(
    `SELECT
       COUNT(DISTINCT o.id)          AS month_orders,
       COALESCE(SUM(oi.subtotal), 0) AS month_revenue
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE oi.seller_id = ?
       AND o.status != 'cancelled'
       AND o.placed_at >= DATE_FORMAT(NOW(), '%Y-%m-01')`,
    [seller_id]
  );

  // Product stats
  const [productRows] = await pool.execute(
    `SELECT
       COUNT(*)                          AS total_products,
       SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active_products,
       SUM(CASE WHEN stock = 0  THEN 1 ELSE 0 END)    AS out_of_stock,
       SUM(CASE WHEN stock < 10 AND stock > 0 THEN 1 ELSE 0 END) AS low_stock,
       COALESCE(SUM(stock), 0) AS total_stock_units
     FROM products WHERE seller_id = ?`,
    [seller_id]
  );

  // Pending orders
  const [pendingRows] = await pool.execute(
    `SELECT COUNT(DISTINCT o.id) AS pending_orders
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE oi.seller_id = ? AND o.status IN ('placed','confirmed','processing')`,
    [seller_id]
  );

  // Unique customers
  const [customerRows] = await pool.execute(
    `SELECT COUNT(DISTINCT o.user_id) AS total_customers
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE oi.seller_id = ?`,
    [seller_id]
  );

  return success(res, {
    revenue: {
      total: parseFloat(revenueRows[0].total_revenue),
      this_month: parseFloat(monthRows[0].month_revenue),
    },
    orders: {
      total: revenueRows[0].total_orders,
      this_month: monthRows[0].month_orders,
      pending: pendingRows[0].pending_orders,
    },
    products: productRows[0],
    customers: customerRows[0].total_customers,
    units_sold: revenueRows[0].total_units_sold,
  });
});

// ── Revenue over time (monthly) ────────────────────────────
exports.getRevenueChart = asyncHandler(async (req, res) => {
  const seller_id = req.seller.id;
  const months = Math.min(24, parseInt(req.query.months) || 6);

  const [rows] = await pool.execute(
    `SELECT
       DATE_FORMAT(o.placed_at, '%Y-%m') AS month,
       DATE_FORMAT(o.placed_at, '%b %Y') AS month_label,
       COUNT(DISTINCT o.id)              AS orders,
       COALESCE(SUM(oi.subtotal), 0)     AS revenue,
       COALESCE(SUM(oi.quantity), 0)     AS units_sold
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE oi.seller_id = ?
       AND o.status != 'cancelled'
       AND o.placed_at >= DATE_SUB(NOW(), INTERVAL ? MONTH)
     GROUP BY month, month_label
     ORDER BY month ASC`,
    [seller_id, months]
  );

  return success(res, { chart: rows, period_months: months });
});

// ── Most sold products ─────────────────────────────────────
exports.getTopProducts = asyncHandler(async (req, res) => {
  const seller_id = req.seller.id;
  const limit = Math.min(20, parseInt(req.query.limit) || 10);
  const period = parseInt(req.query.days) || 30;

  const [rows] = await pool.execute(
    `SELECT
       p.id, p.name, p.price, p.stock,
       (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image,
       COALESCE(SUM(oi.quantity), 0)     AS units_sold,
       COALESCE(SUM(oi.subtotal), 0)     AS revenue,
       COUNT(DISTINCT o.id)              AS order_count,
       p.rating_avg, p.rating_count
     FROM products p
     LEFT JOIN order_items oi ON oi.product_id = p.id AND oi.seller_id = p.seller_id
     LEFT JOIN orders o ON o.id = oi.order_id
       AND o.status != 'cancelled'
       AND o.placed_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     WHERE p.seller_id = ?
     GROUP BY p.id
     ORDER BY units_sold DESC, revenue DESC
     LIMIT ?`,
    [period, seller_id, limit]
  );

  return success(res, { products: rows, period_days: period });
});

// ── Stock alerts ───────────────────────────────────────────
exports.getStockAlerts = asyncHandler(async (req, res) => {
  const seller_id = req.seller.id;
  const threshold = parseInt(req.query.threshold) || 10;

  const [rows] = await pool.execute(
    `SELECT p.id, p.name, p.stock, p.price,
            c.name AS category_name,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image,
            CASE
              WHEN p.stock = 0  THEN 'out_of_stock'
              WHEN p.stock <= ? THEN 'low_stock'
              ELSE 'ok'
            END AS alert_level
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.seller_id = ? AND p.stock <= ?
     ORDER BY p.stock ASC`,
    [threshold, seller_id, threshold]
  );

  const out_of_stock = rows.filter(r => r.alert_level === "out_of_stock");
  const low_stock    = rows.filter(r => r.alert_level === "low_stock");

  return success(res, {
    out_of_stock,
    low_stock,
    counts: { out_of_stock: out_of_stock.length, low_stock: low_stock.length },
  });
});

// ── Category breakdown ─────────────────────────────────────
exports.getCategoryBreakdown = asyncHandler(async (req, res) => {
  const seller_id = req.seller.id;

  const [rows] = await pool.execute(
    `SELECT
       c.id, c.name AS category_name,
       COUNT(DISTINCT p.id)              AS product_count,
       COALESCE(SUM(oi.quantity), 0)     AS units_sold,
       COALESCE(SUM(oi.subtotal), 0)     AS revenue
     FROM products p
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN order_items oi ON oi.product_id = p.id AND oi.seller_id = p.seller_id
     LEFT JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
     WHERE p.seller_id = ?
     GROUP BY c.id, c.name
     ORDER BY revenue DESC`,
    [seller_id]
  );

  const totalRevenue = rows.reduce((s, r) => s + parseFloat(r.revenue), 0);
  const enriched = rows.map(r => ({
    ...r,
    revenue_pct: totalRevenue > 0
      ? parseFloat(((parseFloat(r.revenue) / totalRevenue) * 100).toFixed(1))
      : 0,
  }));

  return success(res, { categories: enriched });
});

// ── Order status distribution ──────────────────────────────
exports.getOrderStatusBreakdown = asyncHandler(async (req, res) => {
  const seller_id = req.seller.id;

  const [rows] = await pool.execute(
    `SELECT o.status, COUNT(DISTINCT o.id) AS count
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     WHERE oi.seller_id = ?
     GROUP BY o.status`,
    [seller_id]
  );

  const totals = rows.reduce((acc, r) => {
    acc[r.status] = r.count;
    return acc;
  }, {});

  const grand_total = Object.values(totals).reduce((a, b) => a + b, 0);
  const breakdown = rows.map(r => ({
    status: r.status,
    count: r.count,
    pct: grand_total > 0
      ? parseFloat(((r.count / grand_total) * 100).toFixed(1))
      : 0,
  }));

  return success(res, { breakdown, totals, grand_total });
});

// ── Recommendation performance ─────────────────────────────
exports.getRecommendationPerformance = asyncHandler(async (req, res) => {
  const seller_id = req.seller.id;
  const days = parseInt(req.query.days) || 30;

  // Overall funnel per rec_type
  const [funnelRows] = await pool.execute(
    `SELECT
       re.rec_type,
       SUM(CASE WHEN re.action = 'impression'   THEN 1 ELSE 0 END) AS impressions,
       SUM(CASE WHEN re.action = 'click'        THEN 1 ELSE 0 END) AS clicks,
       SUM(CASE WHEN re.action = 'add_to_cart'  THEN 1 ELSE 0 END) AS add_to_carts,
       SUM(CASE WHEN re.action = 'purchase'     THEN 1 ELSE 0 END) AS purchases
     FROM recommendation_events re
     JOIN products p ON p.id = re.product_id
     WHERE p.seller_id = ?
       AND re.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     GROUP BY re.rec_type`,
    [seller_id, days]
  );

  // Compute CTR and CVR
  const performance = funnelRows.map(r => ({
    rec_type: r.rec_type,
    impressions: r.impressions,
    clicks: r.clicks,
    add_to_carts: r.add_to_carts,
    purchases: r.purchases,
    ctr: r.impressions > 0
      ? parseFloat(((r.clicks / r.impressions) * 100).toFixed(2))
      : 0,
    atc_rate: r.clicks > 0
      ? parseFloat(((r.add_to_carts / r.clicks) * 100).toFixed(2))
      : 0,
    cvr: r.clicks > 0
      ? parseFloat(((r.purchases / r.clicks) * 100).toFixed(2))
      : 0,
  }));

  // Top recommended products for this seller
  const [topRecProducts] = await pool.execute(
    `SELECT
       p.id, p.name,
       (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image,
       COUNT(CASE WHEN re.action = 'click'    THEN 1 END) AS clicks,
       COUNT(CASE WHEN re.action = 'purchase' THEN 1 END) AS purchases
     FROM recommendation_events re
     JOIN products p ON p.id = re.product_id
     WHERE p.seller_id = ?
       AND re.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     GROUP BY p.id, p.name
     ORDER BY clicks DESC
     LIMIT 5`,
    [seller_id, days]
  );

  // Daily trend
  const [dailyTrend] = await pool.execute(
    `SELECT
       DATE(re.created_at) AS date,
       SUM(CASE WHEN re.action = 'click'    THEN 1 ELSE 0 END) AS clicks,
       SUM(CASE WHEN re.action = 'purchase' THEN 1 ELSE 0 END) AS purchases
     FROM recommendation_events re
     JOIN products p ON p.id = re.product_id
     WHERE p.seller_id = ?
       AND re.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
     GROUP BY DATE(re.created_at)
     ORDER BY date ASC`,
    [seller_id, days]
  );

  return success(res, {
    performance,
    top_products: topRecProducts,
    daily_trend: dailyTrend,
    period_days: days,
  });
});

// ── Platform-wide analytics (admin only) ──────────────────
exports.getPlatformAnalytics = asyncHandler(async (req, res) => {
  const [summary] = await pool.execute(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE is_active = 1)    AS total_users,
      (SELECT COUNT(*) FROM sellers WHERE is_active = 1)  AS total_sellers,
      (SELECT COUNT(*) FROM products WHERE is_active = 1) AS total_products,
      (SELECT COUNT(*) FROM orders)                       AS total_orders,
      (SELECT COALESCE(SUM(total),0) FROM orders WHERE status != 'cancelled') AS total_gmv
  `);

  const [monthlyGmv] = await pool.execute(`
    SELECT
      DATE_FORMAT(placed_at, '%Y-%m') AS month,
      DATE_FORMAT(placed_at, '%b %Y') AS label,
      COUNT(*) AS orders,
      SUM(total) AS gmv
    FROM orders
    WHERE status != 'cancelled'
      AND placed_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
    GROUP BY month, label
    ORDER BY month ASC
  `);

  const [topSellers] = await pool.execute(`
    SELECT s.id, s.store_name,
           COUNT(DISTINCT o.id)    AS orders,
           SUM(oi.subtotal)        AS revenue
    FROM sellers s
    JOIN order_items oi ON oi.seller_id = s.id
    JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
    GROUP BY s.id, s.store_name
    ORDER BY revenue DESC
    LIMIT 10
  `);

  return success(res, {
    summary: summary[0],
    monthly_gmv: monthlyGmv,
    top_sellers: topSellers,
  });
});
