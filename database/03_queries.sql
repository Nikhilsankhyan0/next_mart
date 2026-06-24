-- ============================================================
--  NexMart — Analytics, Recommendation & Business Queries
--  MySQL 8.0+  |  Run after 01_schema.sql + 02_dummy_data.sql
-- ============================================================

USE `nexmart_db`;

-- ============================================================
--  SECTION A: REVENUE ANALYTICS
-- ============================================================

-- ── A1. Total platform GMV (all-time) ─────────────────────
SELECT
  COUNT(*)                                  AS total_orders,
  COUNT(CASE WHEN status  = 'delivered'  THEN 1 END) AS delivered_orders,
  COUNT(CASE WHEN status  = 'cancelled'  THEN 1 END) AS cancelled_orders,
  ROUND(SUM(total), 2)                      AS gross_gmv,
  ROUND(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 2) AS net_gmv,
  ROUND(AVG(CASE WHEN status != 'cancelled' THEN total END), 2)        AS avg_order_value
FROM orders;

-- ── A2. Monthly revenue trend (last 12 months) ────────────
SELECT
  DATE_FORMAT(placed_at, '%Y-%m')      AS month,
  DATE_FORMAT(placed_at, '%b %Y')      AS month_label,
  COUNT(*)                             AS total_orders,
  COUNT(CASE WHEN status = 'delivered' THEN 1 END) AS delivered_orders,
  ROUND(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 2) AS revenue,
  ROUND(AVG(CASE WHEN status != 'cancelled' THEN total END), 2)        AS avg_order_value,
  SUM(CASE WHEN payment_method = 'COD'  THEN 1 ELSE 0 END) AS cod_orders,
  SUM(CASE WHEN payment_method = 'UPI'  THEN 1 ELSE 0 END) AS upi_orders,
  SUM(CASE WHEN payment_method = 'CARD' THEN 1 ELSE 0 END) AS card_orders
FROM orders
WHERE placed_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
GROUP BY month, month_label
ORDER BY month ASC;

-- ── A3. Revenue by category ───────────────────────────────
SELECT
  c.name                                      AS category,
  COUNT(DISTINCT o.id)                        AS orders,
  SUM(oi.quantity)                            AS units_sold,
  ROUND(SUM(oi.subtotal), 2)                  AS revenue,
  ROUND(AVG(oi.price), 2)                     AS avg_unit_price,
  ROUND(SUM(oi.subtotal) * 100.0 /
    (SELECT SUM(subtotal) FROM order_items oi2
     JOIN orders o2 ON o2.id = oi2.order_id
     WHERE o2.status != 'cancelled'), 2)      AS revenue_pct
FROM order_items oi
JOIN orders    o ON o.id = oi.order_id AND o.status != 'cancelled'
JOIN products  p ON p.id = oi.product_id
JOIN categories c ON c.id = p.category_id
GROUP BY c.id, c.name
ORDER BY revenue DESC;

-- ── A4. Revenue by seller ─────────────────────────────────
SELECT
  s.id                                        AS seller_id,
  s.store_name,
  COUNT(DISTINCT o.id)                        AS total_orders,
  SUM(oi.quantity)                            AS units_sold,
  ROUND(SUM(oi.subtotal), 2)                  AS revenue,
  ROUND(AVG(oi.price), 2)                     AS avg_unit_price,
  COUNT(DISTINCT o.user_id)                   AS unique_customers
FROM order_items oi
JOIN orders   o ON o.id = oi.order_id AND o.status != 'cancelled'
JOIN sellers  s ON s.id = oi.seller_id
GROUP BY s.id, s.store_name
ORDER BY revenue DESC;

-- ── A5. Daily revenue for current month ───────────────────
SELECT
  DATE(placed_at)                             AS day,
  DAYNAME(placed_at)                          AS weekday,
  COUNT(*)                                    AS orders,
  ROUND(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 2) AS revenue
FROM orders
WHERE placed_at >= DATE_FORMAT(NOW(), '%Y-%m-01')
GROUP BY DATE(placed_at), DAYNAME(placed_at)
ORDER BY day ASC;

-- ── A6. Revenue growth: this month vs last month ──────────
SELECT
  ROUND(SUM(CASE WHEN placed_at >= DATE_FORMAT(NOW(),'%Y-%m-01')
                  AND status != 'cancelled' THEN total ELSE 0 END), 2)  AS this_month,
  ROUND(SUM(CASE WHEN placed_at >= DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH),'%Y-%m-01')
                  AND placed_at <  DATE_FORMAT(NOW(),'%Y-%m-01')
                  AND status != 'cancelled' THEN total ELSE 0 END), 2)  AS last_month,
  ROUND(
    (SUM(CASE WHEN placed_at >= DATE_FORMAT(NOW(),'%Y-%m-01')
              AND status != 'cancelled' THEN total ELSE 0 END) -
     SUM(CASE WHEN placed_at >= DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH),'%Y-%m-01')
              AND placed_at <  DATE_FORMAT(NOW(),'%Y-%m-01')
              AND status != 'cancelled' THEN total ELSE 0 END)
    ) * 100.0 /
    NULLIF(SUM(CASE WHEN placed_at >= DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH),'%Y-%m-01')
                    AND placed_at <  DATE_FORMAT(NOW(),'%Y-%m-01')
                    AND status != 'cancelled' THEN total ELSE 0 END), 0)
  , 2)                                                                  AS growth_pct
FROM orders;

-- ── A7. Cohort retention: repeat purchase analysis ────────
SELECT
  u.id                                        AS user_id,
  u.name,
  u.email,
  COUNT(DISTINCT o.id)                        AS total_orders,
  ROUND(SUM(o.total), 2)                      AS lifetime_value,
  MIN(o.placed_at)                            AS first_order,
  MAX(o.placed_at)                            AS last_order,
  DATEDIFF(MAX(o.placed_at), MIN(o.placed_at)) AS customer_age_days,
  CASE
    WHEN COUNT(DISTINCT o.id) >= 5 THEN 'Champion'
    WHEN COUNT(DISTINCT o.id) >= 3 THEN 'Loyal'
    WHEN COUNT(DISTINCT o.id) = 2  THEN 'Returning'
    ELSE 'One-Time'
  END                                         AS customer_segment
FROM users u
JOIN orders o ON o.user_id = u.id AND o.status != 'cancelled'
GROUP BY u.id, u.name, u.email
ORDER BY lifetime_value DESC;


-- ============================================================
--  SECTION B: PRODUCT ANALYTICS
-- ============================================================

-- ── B1. Most sold products (all time) ────────────────────
SELECT
  p.id,
  p.name,
  p.brand,
  c.name                                      AS category,
  p.price,
  SUM(oi.quantity)                            AS units_sold,
  ROUND(SUM(oi.subtotal), 2)                  AS revenue,
  COUNT(DISTINCT o.id)                        AS order_count,
  p.stock                                     AS stock_remaining,
  p.rating_avg,
  p.rating_count,
  p.total_views
FROM products p
JOIN order_items oi ON oi.product_id = p.id
JOIN orders     o  ON o.id = oi.order_id AND o.status != 'cancelled'
JOIN categories c  ON c.id = p.category_id
GROUP BY p.id, p.name, p.brand, c.name, p.price, p.stock, p.rating_avg, p.rating_count, p.total_views
ORDER BY units_sold DESC
LIMIT 10;

-- ── B2. Top products by revenue ───────────────────────────
SELECT
  p.id,
  p.name,
  p.brand,
  ROUND(SUM(oi.subtotal), 2)                  AS revenue,
  SUM(oi.quantity)                            AS units_sold,
  ROUND(SUM(oi.subtotal) / SUM(oi.quantity), 2) AS avg_selling_price,
  ROUND((p.original_price - p.price) / p.original_price * 100, 1) AS discount_pct
FROM products p
JOIN order_items oi ON oi.product_id = p.id
JOIN orders     o  ON o.id = oi.order_id AND o.status != 'cancelled'
GROUP BY p.id, p.name, p.brand, p.original_price, p.price
ORDER BY revenue DESC
LIMIT 10;

-- ── B3. Stock status report ───────────────────────────────
SELECT
  p.id,
  p.name,
  s.store_name                                AS seller,
  c.name                                      AS category,
  p.stock,
  p.stock_reserved,
  (p.stock - p.stock_reserved)               AS available_stock,
  p.total_sold,
  CASE
    WHEN p.stock = 0               THEN 'Out of Stock'
    WHEN p.stock - p.stock_reserved <= 5  THEN 'Critical'
    WHEN p.stock - p.stock_reserved <= 20 THEN 'Low Stock'
    ELSE 'In Stock'
  END                                         AS stock_status,
  -- Days of inventory remaining based on 30-day avg sales
  ROUND(
    (p.stock - p.stock_reserved) /
    NULLIF(
      (SELECT SUM(oi2.quantity) / 30
       FROM order_items oi2
       JOIN orders o2 ON o2.id = oi2.order_id
       WHERE oi2.product_id = p.id
         AND o2.status != 'cancelled'
         AND o2.placed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      ), 0
    )
  , 0)                                        AS days_of_stock
FROM products p
JOIN sellers    s ON s.id = p.seller_id
JOIN categories c ON c.id = p.category_id
WHERE p.is_active = 1
ORDER BY p.stock ASC;

-- ── B4. Slow-moving products (low views + low sales) ─────
SELECT
  p.id,
  p.name,
  p.brand,
  p.price,
  p.stock,
  p.total_views,
  COALESCE(SUM(oi.quantity), 0)              AS units_sold_30d,
  p.created_at,
  DATEDIFF(NOW(), p.created_at)             AS age_days
FROM products p
LEFT JOIN order_items oi ON oi.product_id = p.id
  AND oi.order_id IN (SELECT id FROM orders WHERE placed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                       AND status != 'cancelled')
WHERE p.is_active = 1
  AND p.created_at <= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY p.id, p.name, p.brand, p.price, p.stock, p.total_views, p.created_at
HAVING units_sold_30d < 5
ORDER BY units_sold_30d ASC, p.total_views ASC
LIMIT 20;

-- ── B5. Product performance with conversion rate ──────────
SELECT
  p.id,
  p.name,
  p.total_views,
  COUNT(DISTINCT i_cart.user_id)             AS add_to_cart_users,
  COALESCE(SUM(oi.quantity), 0)              AS units_sold,
  ROUND(
    COUNT(DISTINCT i_cart.user_id) * 100.0 / NULLIF(p.total_views, 0)
  , 2)                                        AS view_to_cart_pct,
  ROUND(
    COALESCE(SUM(oi.quantity), 0) * 100.0 / NULLIF(p.total_views, 0)
  , 2)                                        AS view_to_purchase_pct,
  p.rating_avg,
  p.rating_count
FROM products p
LEFT JOIN interactions i_cart ON i_cart.product_id = p.id AND i_cart.action = 'add_to_cart'
LEFT JOIN order_items oi      ON oi.product_id = p.id
LEFT JOIN orders o            ON o.id = oi.order_id AND o.status != 'cancelled'
WHERE p.is_active = 1
GROUP BY p.id, p.name, p.total_views, p.rating_avg, p.rating_count
ORDER BY view_to_purchase_pct DESC
LIMIT 15;


-- ============================================================
--  SECTION C: SELLER DASHBOARD QUERIES
-- ============================================================

-- ── C1. Seller summary KPIs (pass seller_id = 1) ─────────
SELECT
  s.store_name,
  COUNT(DISTINCT o.id)                        AS total_orders,
  SUM(oi.quantity)                            AS total_units_sold,
  ROUND(SUM(oi.subtotal), 2)                  AS total_revenue,
  ROUND(AVG(oi.subtotal / oi.quantity), 2)    AS avg_unit_price,
  COUNT(DISTINCT o.user_id)                   AS unique_customers,
  (SELECT COUNT(*) FROM products WHERE seller_id = 1 AND is_active = 1)   AS active_products,
  (SELECT COUNT(*) FROM products WHERE seller_id = 1 AND stock = 0)       AS out_of_stock,
  (SELECT COUNT(*) FROM products WHERE seller_id = 1 AND stock BETWEEN 1 AND 10) AS low_stock
FROM sellers s
JOIN order_items oi ON oi.seller_id = s.id
JOIN orders     o  ON o.id = oi.order_id AND o.status != 'cancelled'
WHERE s.id = 1
GROUP BY s.id, s.store_name;

-- ── C2. Seller's monthly revenue chart ────────────────────
SELECT
  DATE_FORMAT(o.placed_at, '%Y-%m')          AS month,
  DATE_FORMAT(o.placed_at, '%b %Y')          AS label,
  COUNT(DISTINCT o.id)                        AS orders,
  SUM(oi.quantity)                            AS units_sold,
  ROUND(SUM(oi.subtotal), 2)                  AS revenue
FROM order_items oi
JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
WHERE oi.seller_id = 1
  AND o.placed_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
GROUP BY month, label
ORDER BY month ASC;

-- ── C3. Seller's top products ─────────────────────────────
SELECT
  p.id,
  p.name,
  p.price,
  p.stock,
  SUM(oi.quantity)                            AS units_sold,
  ROUND(SUM(oi.subtotal), 2)                  AS revenue,
  p.rating_avg,
  p.rating_count
FROM products p
JOIN order_items oi ON oi.product_id = p.id AND oi.seller_id = p.seller_id
JOIN orders     o  ON o.id = oi.order_id AND o.status != 'cancelled'
WHERE p.seller_id = 1
GROUP BY p.id, p.name, p.price, p.stock, p.rating_avg, p.rating_count
ORDER BY units_sold DESC
LIMIT 10;

-- ── C4. Seller order status breakdown ────────────────────
SELECT
  o.status,
  COUNT(DISTINCT o.id)                        AS order_count,
  ROUND(SUM(oi.subtotal), 2)                  AS revenue,
  ROUND(COUNT(DISTINCT o.id) * 100.0 /
    (SELECT COUNT(DISTINCT o2.id)
     FROM orders o2 JOIN order_items oi2 ON oi2.order_id = o2.id
     WHERE oi2.seller_id = 1), 2)             AS pct
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE oi.seller_id = 1
GROUP BY o.status
ORDER BY order_count DESC;

-- ── C5. Seller's recent orders with customer info ─────────
SELECT
  o.id                                        AS order_id,
  o.order_number,
  u.name                                      AS customer_name,
  u.email                                     AS customer_email,
  GROUP_CONCAT(oi.name ORDER BY oi.id SEPARATOR ', ') AS products,
  SUM(oi.quantity)                            AS total_qty,
  ROUND(SUM(oi.subtotal), 2)                  AS seller_revenue,
  o.status                                    AS order_status,
  o.payment_method,
  o.placed_at
FROM orders o
JOIN order_items oi ON oi.order_id = o.id AND oi.seller_id = 1
JOIN users u        ON u.id = o.user_id
GROUP BY o.id, o.order_number, u.name, u.email, o.status, o.payment_method, o.placed_at
ORDER BY o.placed_at DESC
LIMIT 20;


-- ============================================================
--  SECTION D: RECOMMENDATION QUERIES
-- ============================================================

-- ── D1. Get similar products for product_id = 1 ──────────
SELECT
  r.rec_type,
  r.score,
  r.co_purchase_cnt,
  r.algorithm,
  p.id,
  p.name,
  p.brand,
  p.price,
  p.original_price,
  ROUND((p.original_price - p.price) / p.original_price * 100) AS discount_pct,
  p.rating_avg,
  p.rating_count,
  pi.url                                      AS image
FROM recommendations r
JOIN products      p  ON p.id = r.recommended_product_id
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE r.source_product_id = 1
  AND r.rec_type = 'similar'
  AND r.is_active = 1
  AND (r.expires_at IS NULL OR r.expires_at > NOW())
  AND p.is_active = 1
  AND p.stock > 0
ORDER BY r.score DESC
LIMIT 6;

-- ── D2. Frequently bought together for product_id = 1 ────
SELECT
  r.co_purchase_cnt,
  r.score,
  p.id,
  p.name,
  p.brand,
  p.price,
  p.original_price,
  p.rating_avg,
  pi.url                                      AS image
FROM recommendations r
JOIN products      p  ON p.id = r.recommended_product_id
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE r.source_product_id = 1
  AND r.rec_type = 'frequently_bought'
  AND r.is_active = 1
  AND p.is_active = 1
  AND p.stock > 0
ORDER BY r.co_purchase_cnt DESC, r.score DESC
LIMIT 4;

-- ── D3. Recently viewed products for user_id = 1 ─────────
SELECT
  rv.view_count,
  rv.last_viewed,
  p.id,
  p.name,
  p.brand,
  p.price,
  p.original_price,
  ROUND((p.original_price - p.price) / p.original_price * 100) AS discount_pct,
  p.rating_avg,
  p.stock,
  pi.url                                      AS image
FROM recently_viewed rv
JOIN products      p  ON p.id = rv.product_id
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE rv.user_id = 1
  AND p.is_active = 1
ORDER BY rv.last_viewed DESC
LIMIT 8;

-- ── D4. Personalized recommendations for user_id = 1 ─────
-- Step 1: Find user's preferred categories from history
WITH user_prefs AS (
  SELECT
    p.category_id,
    COUNT(*) AS weight
  FROM (
    SELECT oi.product_id FROM order_items oi
    JOIN orders o ON o.id = oi.order_id WHERE o.user_id = 1
    UNION ALL
    SELECT product_id FROM recently_viewed WHERE user_id = 1
    UNION ALL
    SELECT product_id FROM wishlist WHERE user_id = 1
  ) src
  JOIN products p ON p.id = src.product_id
  GROUP BY p.category_id
  ORDER BY weight DESC
  LIMIT 4
),
-- Step 2: Products the user has already seen/bought
seen AS (
  SELECT product_id FROM order_items oi
  JOIN orders o ON o.id = oi.order_id WHERE o.user_id = 1
  UNION
  SELECT product_id FROM recently_viewed WHERE user_id = 1
)
SELECT
  up.weight                                   AS preference_score,
  p.id,
  p.name,
  p.brand,
  p.price,
  p.original_price,
  p.rating_avg,
  p.rating_count,
  p.total_sold,
  pi.url                                      AS image
FROM user_prefs up
JOIN products p ON p.category_id = up.category_id
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE p.is_active = 1
  AND p.stock > 0
  AND p.id NOT IN (SELECT product_id FROM seen)
ORDER BY up.weight DESC, p.rating_avg DESC, p.total_sold DESC
LIMIT 12;

-- ── D5. Compute co-purchase pairs from order history ──────
-- (Run this periodically to refresh recommendations table)
INSERT INTO recommendations
  (source_product_id, recommended_product_id, rec_type, score, algorithm, co_purchase_cnt)
SELECT
  oi1.product_id                              AS source_product_id,
  oi2.product_id                              AS recommended_product_id,
  'frequently_bought'                         AS rec_type,
  ROUND(COUNT(*) / (
    SELECT COUNT(*) FROM order_items WHERE product_id = oi1.product_id
  ), 4)                                       AS score,
  'co_purchase'                               AS algorithm,
  COUNT(*)                                    AS co_purchase_cnt
FROM order_items oi1
JOIN order_items oi2 ON oi2.order_id = oi1.order_id
  AND oi2.product_id != oi1.product_id
JOIN orders o ON o.id = oi1.order_id AND o.status != 'cancelled'
GROUP BY oi1.product_id, oi2.product_id
HAVING COUNT(*) >= 2
ON DUPLICATE KEY UPDATE
  co_purchase_cnt = VALUES(co_purchase_cnt),
  score           = VALUES(score),
  generated_at    = NOW();

-- ── D6. Content-based similar products (tag overlap) ──────
-- Find products sharing the most tags with product_id = 1
SELECT
  p2.id,
  p2.name,
  p2.brand,
  p2.price,
  p2.rating_avg,
  pi.url                                      AS image,
  -- Count overlapping tags
  (
    SELECT COUNT(*)
    FROM JSON_TABLE(p1.tags, '$[*]' COLUMNS (tag VARCHAR(100) PATH '$')) jt1
    JOIN JSON_TABLE(p2.tags, '$[*]' COLUMNS (tag VARCHAR(100) PATH '$')) jt2
      ON jt1.tag = jt2.tag
  )                                           AS shared_tags
FROM products p1
JOIN products p2 ON p2.id != p1.id
  AND p2.category_id = p1.category_id
  AND p2.is_active = 1
  AND p2.stock > 0
LEFT JOIN product_images pi ON pi.product_id = p2.id AND pi.is_primary = 1
WHERE p1.id = 1
ORDER BY shared_tags DESC, p2.rating_avg DESC
LIMIT 6;

-- ── D7. Trending products (last 30 days by purchase volume) 
SELECT
  p.id,
  p.name,
  p.brand,
  p.price,
  p.original_price,
  p.rating_avg,
  pi.url                                      AS image,
  SUM(oi.quantity)                            AS units_sold_30d,
  COUNT(DISTINCT o.user_id)                   AS unique_buyers,
  ROUND(SUM(oi.quantity) * 100.0 /
    (SELECT SUM(oi2.quantity) FROM order_items oi2
     JOIN orders o2 ON o2.id = oi2.order_id
     WHERE o2.placed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
       AND o2.status != 'cancelled'), 2)      AS market_share_pct
FROM products p
JOIN order_items oi ON oi.product_id = p.id
JOIN orders     o  ON o.id = oi.order_id
  AND o.placed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
  AND o.status != 'cancelled'
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE p.is_active = 1
GROUP BY p.id, p.name, p.brand, p.price, p.original_price, p.rating_avg, pi.url
ORDER BY units_sold_30d DESC
LIMIT 10;

-- ── D8. Top deals (highest discount percentage) ───────────
SELECT
  p.id,
  p.name,
  p.brand,
  p.price,
  p.original_price,
  ROUND((p.original_price - p.price), 2)     AS savings,
  ROUND((p.original_price - p.price) / p.original_price * 100, 1) AS discount_pct,
  p.stock,
  p.rating_avg,
  pi.url                                      AS image
FROM products p
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE p.is_active = 1
  AND p.stock > 0
  AND p.original_price > p.price
ORDER BY discount_pct DESC, p.total_sold DESC
LIMIT 10;


-- ============================================================
--  SECTION E: RECOMMENDATION PERFORMANCE ANALYTICS
-- ============================================================

-- ── E1. Recommendation funnel by type ────────────────────
SELECT
  rec_type,
  COUNT(CASE WHEN action = 'impression'   THEN 1 END) AS impressions,
  COUNT(CASE WHEN action = 'click'        THEN 1 END) AS clicks,
  COUNT(CASE WHEN action = 'add_to_cart'  THEN 1 END) AS add_to_carts,
  COUNT(CASE WHEN action = 'purchase'     THEN 1 END) AS purchases,
  ROUND(COUNT(CASE WHEN action = 'click' THEN 1 END) * 100.0 /
    NULLIF(COUNT(CASE WHEN action = 'impression' THEN 1 END), 0), 2)  AS ctr_pct,
  ROUND(COUNT(CASE WHEN action = 'add_to_cart' THEN 1 END) * 100.0 /
    NULLIF(COUNT(CASE WHEN action = 'click' THEN 1 END), 0), 2)       AS click_to_cart_pct,
  ROUND(COUNT(CASE WHEN action = 'purchase' THEN 1 END) * 100.0 /
    NULLIF(COUNT(CASE WHEN action = 'click' THEN 1 END), 0), 2)       AS cvr_pct,
  ROUND(COALESCE(SUM(CASE WHEN action = 'purchase' THEN value END), 0), 2) AS attributed_revenue
FROM interactions
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY rec_type
ORDER BY impressions DESC;

-- ── E2. Daily recommendation CTR trend ───────────────────
SELECT
  DATE(created_at)                            AS day,
  rec_type,
  COUNT(CASE WHEN action = 'impression' THEN 1 END) AS impressions,
  COUNT(CASE WHEN action = 'click'      THEN 1 END) AS clicks,
  ROUND(COUNT(CASE WHEN action = 'click' THEN 1 END) * 100.0 /
    NULLIF(COUNT(CASE WHEN action = 'impression' THEN 1 END), 0), 2)  AS ctr_pct
FROM interactions
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
  AND rec_type NOT IN ('direct','search','category')
GROUP BY DATE(created_at), rec_type
ORDER BY day ASC, impressions DESC;

-- ── E3. Top products driven by recommendations ────────────
SELECT
  p.id,
  p.name,
  p.brand,
  COUNT(CASE WHEN i.action = 'click'        THEN 1 END) AS rec_clicks,
  COUNT(CASE WHEN i.action = 'add_to_cart'  THEN 1 END) AS rec_add_to_carts,
  COUNT(CASE WHEN i.action = 'purchase'     THEN 1 END) AS rec_purchases,
  ROUND(SUM(CASE WHEN i.action = 'purchase' THEN i.value ELSE 0 END), 2) AS rec_revenue,
  ROUND(COUNT(CASE WHEN i.action = 'click' THEN 1 END) * 100.0 /
    NULLIF(COUNT(CASE WHEN i.action = 'impression' THEN 1 END), 0), 2) AS ctr_pct
FROM interactions i
JOIN products p ON p.id = i.product_id
WHERE i.rec_type NOT IN ('direct','search','category')
  AND i.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY p.id, p.name, p.brand
ORDER BY rec_revenue DESC
LIMIT 10;

-- ── E4. Product view source attribution ───────────────────
SELECT
  pv.source,
  COUNT(*)                                    AS view_count,
  COUNT(DISTINCT pv.user_id)                  AS unique_users,
  ROUND(AVG(pv.duration_s), 1)               AS avg_duration_s,
  ROUND(COUNT(*) * 100.0 /
    (SELECT COUNT(*) FROM product_views
     WHERE viewed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)), 2) AS traffic_share_pct
FROM product_views pv
WHERE pv.viewed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY pv.source
ORDER BY view_count DESC;

-- ── E5. User engagement: views per session ────────────────
SELECT
  pv.session_id,
  COUNT(*)                                    AS pages_viewed,
  COUNT(DISTINCT pv.product_id)               AS unique_products,
  MIN(pv.viewed_at)                           AS session_start,
  MAX(pv.viewed_at)                           AS session_end,
  TIMESTAMPDIFF(MINUTE, MIN(pv.viewed_at), MAX(pv.viewed_at)) AS session_duration_min
FROM product_views pv
WHERE pv.session_id IS NOT NULL
GROUP BY pv.session_id
HAVING pages_viewed > 1
ORDER BY pages_viewed DESC
LIMIT 20;


-- ============================================================
--  SECTION F: USER ANALYTICS
-- ============================================================

-- ── F1. New users registration trend ─────────────────────
SELECT
  DATE_FORMAT(created_at, '%Y-%m')            AS month,
  COUNT(*)                                    AS new_registrations,
  COUNT(CASE WHEN email_verified = 1 THEN 1 END) AS verified_users
FROM users
WHERE role = 'user'
GROUP BY month
ORDER BY month ASC;

-- ── F2. Top customers by lifetime value ──────────────────
SELECT
  u.id,
  u.name,
  u.email,
  COUNT(DISTINCT o.id)                        AS total_orders,
  ROUND(SUM(o.total), 2)                      AS lifetime_value,
  ROUND(AVG(o.total), 2)                      AS avg_order_value,
  MAX(o.placed_at)                            AS last_order_date,
  DATEDIFF(NOW(), MAX(o.placed_at))           AS days_since_last_order
FROM users u
JOIN orders o ON o.user_id = u.id AND o.status != 'cancelled'
GROUP BY u.id, u.name, u.email
ORDER BY lifetime_value DESC
LIMIT 10;

-- ── F3. Cart abandonment analysis ────────────────────────
SELECT
  u.id                                        AS user_id,
  u.name,
  u.email,
  COUNT(c.id)                                 AS items_in_cart,
  ROUND(SUM(c.quantity * p.price), 2)         AS cart_value,
  MAX(c.updated_at)                           AS last_updated,
  DATEDIFF(NOW(), MAX(c.updated_at))          AS days_abandoned
FROM cart c
JOIN users    u ON u.id = c.user_id
JOIN products p ON p.id = c.product_id
GROUP BY u.id, u.name, u.email
HAVING days_abandoned >= 1
ORDER BY cart_value DESC;

-- ── F4. Wishlist to purchase conversion ──────────────────
SELECT
  p.id,
  p.name,
  p.brand,
  COUNT(DISTINCT w.user_id)                   AS wishlisted_by,
  COUNT(DISTINCT oi.order_id)                 AS purchased_count,
  ROUND(COUNT(DISTINCT oi.order_id) * 100.0 /
    NULLIF(COUNT(DISTINCT w.user_id), 0), 2)  AS wishlist_to_purchase_pct
FROM wishlist w
JOIN products p ON p.id = w.product_id
LEFT JOIN order_items oi ON oi.product_id = w.product_id
  AND oi.order_id IN (
    SELECT o.id FROM orders o WHERE o.user_id = w.user_id AND o.status != 'cancelled'
  )
GROUP BY p.id, p.name, p.brand
ORDER BY wishlisted_by DESC;


-- ============================================================
--  SECTION G: STORED PROCEDURES
-- ============================================================

DELIMITER $$

-- ── G1. Procedure: refresh product_pairs from order history
DROP PROCEDURE IF EXISTS `sp_refresh_product_pairs` $$
CREATE PROCEDURE `sp_refresh_product_pairs`()
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Upsert co-purchase counts
  INSERT INTO recommendations
    (source_product_id, recommended_product_id, rec_type, score, algorithm, co_purchase_cnt)
  SELECT
    oi1.product_id,
    oi2.product_id,
    'frequently_bought',
    ROUND(COUNT(*) / GREATEST((SELECT COUNT(*) FROM order_items WHERE product_id = oi1.product_id), 1), 4),
    'co_purchase',
    COUNT(*)
  FROM order_items oi1
  JOIN order_items oi2 ON oi2.order_id = oi1.order_id AND oi2.product_id != oi1.product_id
  JOIN orders o ON o.id = oi1.order_id AND o.status != 'cancelled'
  GROUP BY oi1.product_id, oi2.product_id
  HAVING COUNT(*) >= 2
  ON DUPLICATE KEY UPDATE
    co_purchase_cnt = VALUES(co_purchase_cnt),
    score           = VALUES(score),
    generated_at    = NOW();

  COMMIT;
  SELECT ROW_COUNT() AS pairs_updated;
END $$

-- ── G2. Procedure: update product rating after review ─────
DROP PROCEDURE IF EXISTS `sp_update_product_rating` $$
CREATE PROCEDURE `sp_update_product_rating`(IN p_product_id INT)
BEGIN
  UPDATE products
  SET
    rating_avg   = (SELECT ROUND(AVG(rating), 2) FROM reviews WHERE product_id = p_product_id),
    rating_count = (SELECT COUNT(*)              FROM reviews WHERE product_id = p_product_id)
  WHERE id = p_product_id;
END $$

-- ── G3. Procedure: place COD order (transactional) ────────
DROP PROCEDURE IF EXISTS `sp_place_cod_order` $$
CREATE PROCEDURE `sp_place_cod_order`(
  IN  p_user_id       INT,
  IN  p_address_snap  JSON,
  OUT p_order_number  VARCHAR(30),
  OUT p_order_total   DECIMAL(12,2)
)
BEGIN
  DECLARE v_order_id   INT;
  DECLARE v_subtotal   DECIMAL(12,2) DEFAULT 0;
  DECLARE v_delivery   DECIMAL(8,2)  DEFAULT 0;
  DECLARE v_total      DECIMAL(12,2) DEFAULT 0;
  DECLARE v_order_num  VARCHAR(30);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    SET p_order_number = NULL;
    SET p_order_total  = 0;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Compute subtotal from cart
  SELECT ROUND(SUM(c.quantity * p.price), 2)
  INTO v_subtotal
  FROM cart c JOIN products p ON p.id = c.product_id
  WHERE c.user_id = p_user_id;

  IF v_subtotal IS NULL OR v_subtotal = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cart is empty';
  END IF;

  SET v_delivery   = IF(v_subtotal >= 499, 0, 49);
  SET v_total      = v_subtotal + v_delivery;
  SET v_order_num  = CONCAT('ORD-', UPPER(SUBSTRING(MD5(RAND()), 1, 8)));

  -- Create order header
  INSERT INTO orders (order_number, user_id, subtotal, delivery_fee, total,
                      payment_method, payment_status, status, address_snapshot)
  VALUES (v_order_num, p_user_id, v_subtotal, v_delivery, v_total,
          'COD', 'pending', 'placed', p_address_snap);

  SET v_order_id = LAST_INSERT_ID();

  -- Insert order items + deduct stock
  INSERT INTO order_items (order_id, product_id, seller_id, name, sku, price, original_price, quantity, subtotal)
  SELECT
    v_order_id,
    c.product_id,
    p.seller_id,
    p.name,
    p.sku,
    p.price,
    p.original_price,
    c.quantity,
    ROUND(c.quantity * p.price, 2)
  FROM cart c JOIN products p ON p.id = c.product_id
  WHERE c.user_id = p_user_id;

  -- Deduct stock
  UPDATE products p
  JOIN cart c ON c.product_id = p.id AND c.user_id = p_user_id
  SET p.stock      = p.stock - c.quantity,
      p.total_sold = p.total_sold + c.quantity;

  -- Clear cart
  DELETE FROM cart WHERE user_id = p_user_id;

  COMMIT;

  SET p_order_number = v_order_num;
  SET p_order_total  = v_total;
END $$

DELIMITER ;


-- ============================================================
--  SECTION H: USEFUL VIEWS
-- ============================================================

-- ── H1. View: product catalogue with primary image & seller
CREATE OR REPLACE VIEW `v_product_catalogue` AS
SELECT
  p.id,
  p.name,
  p.slug,
  p.brand,
  p.price,
  p.original_price,
  ROUND((p.original_price - p.price) / p.original_price * 100) AS discount_pct,
  p.stock,
  p.rating_avg,
  p.rating_count,
  p.total_sold,
  p.total_views,
  p.is_featured,
  c.id   AS category_id,
  c.name AS category_name,
  c.slug AS category_slug,
  s.id   AS seller_id,
  s.store_name,
  s.is_verified AS seller_verified,
  pi.url AS primary_image,
  p.tags,
  p.created_at
FROM products p
JOIN categories c ON c.id = p.category_id
JOIN sellers    s ON s.id = p.seller_id
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE p.is_active = 1;

-- ── H2. View: order summary with customer & status ────────
CREATE OR REPLACE VIEW `v_order_summary` AS
SELECT
  o.id,
  o.order_number,
  o.status,
  o.payment_method,
  o.payment_status,
  o.subtotal,
  o.delivery_fee,
  o.discount,
  o.total,
  o.placed_at,
  o.delivered_at,
  u.id    AS user_id,
  u.name  AS customer_name,
  u.email AS customer_email,
  (SELECT COUNT(*) FROM order_items WHERE order_id = o.id)       AS item_count,
  (SELECT SUM(quantity) FROM order_items WHERE order_id = o.id)  AS total_units
FROM orders o
JOIN users u ON u.id = o.user_id;

-- ── H3. View: seller revenue summary ─────────────────────
CREATE OR REPLACE VIEW `v_seller_revenue` AS
SELECT
  s.id                              AS seller_id,
  s.store_name,
  COUNT(DISTINCT oi.order_id)       AS total_orders,
  SUM(oi.quantity)                  AS units_sold,
  ROUND(SUM(oi.subtotal), 2)        AS total_revenue,
  COUNT(DISTINCT p.id)              AS product_count,
  ROUND(AVG(p.rating_avg), 2)       AS avg_product_rating
FROM sellers s
JOIN order_items oi ON oi.seller_id = s.id
JOIN orders     o  ON o.id = oi.order_id AND o.status != 'cancelled'
JOIN products   p  ON p.seller_id = s.id
GROUP BY s.id, s.store_name;
