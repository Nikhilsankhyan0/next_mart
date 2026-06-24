const { pool } = require("../config/db");
const { success, error, paginated, asyncHandler } = require("../utils/response");
const { slugify, parsePagination } = require("../utils/helpers");
const path = require("path");

// ── List products (public, with filters) ──────────────────
exports.listProducts = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query);
  const { category, search, min_price, max_price, brand, sort, seller_id } = req.query;

  let where = ["p.is_active = 1"];
  const params = [];

  if (category) {
    where.push("c.slug = ?");
    params.push(category);
  }
  if (seller_id) {
    where.push("p.seller_id = ?");
    params.push(parseInt(seller_id));
  }
  if (brand) {
    where.push("p.brand = ?");
    params.push(brand);
  }
  if (min_price) {
    where.push("p.price >= ?");
    params.push(parseFloat(min_price));
  }
  if (max_price) {
    where.push("p.price <= ?");
    params.push(parseFloat(max_price));
  }
  if (search && search.trim().length >= 2) {
    where.push("(p.name LIKE ? OR p.brand LIKE ? OR p.description LIKE ?)");
    const q = `%${search.trim()}%`;
    params.push(q, q, q);
  }

  const whereClause = where.length ? "WHERE " + where.join(" AND ") : "";

  const sortMap = {
    price_asc:  "p.price ASC",
    price_desc: "p.price DESC",
    rating:     "p.rating_avg DESC",
    newest:     "p.created_at DESC",
    popular:    "p.total_sold DESC",
  };
  const orderBy = sortMap[sort] || "p.created_at DESC";

  const countSql = `
    SELECT COUNT(*) as total
    FROM products p
    JOIN categories c ON c.id = p.category_id
    ${whereClause}
  `;
  const [countRows] = await pool.execute(countSql, params);
  const total = countRows[0].total;

  const sql = `
    SELECT p.id, p.name, p.slug, p.brand, p.price, p.original_price, p.stock,
           p.rating_avg, p.rating_count, p.total_sold, p.tags,
           c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
           s.store_name AS seller_name,
           (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image
    FROM products p
    JOIN categories c ON c.id = p.category_id
    JOIN sellers   s ON s.id = p.seller_id
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;
  const [products] = await pool.execute(sql, [...params, limit, offset]);

  return paginated(res, products, total, page, limit);
});

// ── Get single product ─────────────────────────────────────
exports.getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isSlug = isNaN(id);

  const [rows] = await pool.execute(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
            s.id AS seller_id, s.store_name, s.is_verified AS seller_verified
     FROM products p
     JOIN categories c ON c.id = p.category_id
     JOIN sellers   s ON s.id = p.seller_id
     WHERE ${isSlug ? "p.slug" : "p.id"} = ? AND p.is_active = 1`,
    [id]
  );

  if (!rows.length) return error(res, "Product not found.", 404);

  const product = rows[0];

  // Fetch images
  const [images] = await pool.execute(
    "SELECT id, url, is_primary, sort_order FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC",
    [product.id]
  );

  // Parse tags JSON
  if (typeof product.tags === "string") {
    try { product.tags = JSON.parse(product.tags); } catch (_) { product.tags = []; }
  }

  // Track recently viewed
  if (req.user) {
    await pool.execute(
      `INSERT INTO recently_viewed (user_id, product_id, viewed_at)
       VALUES (?, ?, NOW())
       ON DUPLICATE KEY UPDATE viewed_at = NOW()`,
      [req.user.id, product.id]
    ).catch(() => {}); // non-blocking
  }

  return success(res, { product: { ...product, images } });
});

// ── Create product (seller) ────────────────────────────────
exports.createProduct = asyncHandler(async (req, res) => {
  const { name, category_id, description, brand, price, original_price, stock, sku, weight_kg, tags } = req.body;
  const seller_id = req.seller.id;

  let slug = slugify(name);
  // Ensure unique slug
  const [slugCheck] = await pool.execute("SELECT id FROM products WHERE slug LIKE ?", [`${slug}%`]);
  if (slugCheck.length) slug = `${slug}-${Date.now()}`;

  const tagsJson = tags ? JSON.stringify(Array.isArray(tags) ? tags : tags.split(",").map(t => t.trim())) : null;

  const [result] = await pool.execute(
    `INSERT INTO products (seller_id, category_id, name, slug, description, brand, price, original_price, stock, sku, weight_kg, tags)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [seller_id, category_id, name, slug, description || null, brand || null,
     parseFloat(price), parseFloat(original_price), parseInt(stock), sku || null,
     weight_kg ? parseFloat(weight_kg) : null, tagsJson]
  );

  const productId = result.insertId;

  // Handle uploaded images
  if (req.files && req.files.length > 0) {
    const imageInserts = req.files.map((file, idx) =>
      pool.execute(
        "INSERT INTO product_images (product_id, url, is_primary, sort_order) VALUES (?, ?, ?, ?)",
        [productId, file.filename, idx === 0 ? 1 : 0, idx]
      )
    );
    await Promise.all(imageInserts);
  }

  const [rows] = await pool.execute("SELECT * FROM products WHERE id = ?", [productId]);
  return success(res, { product: rows[0] }, "Product created successfully.", 201);
});

// ── Update product (seller) ────────────────────────────────
exports.updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const [existing] = await pool.execute(
    "SELECT id FROM products WHERE id = ? AND seller_id = ?",
    [id, req.seller.id]
  );
  if (!existing.length) return error(res, "Product not found.", 404);

  const { name, category_id, description, brand, price, original_price, stock, sku, weight_kg, tags, is_active } = req.body;
  const fields = [];
  const values = [];

  if (name !== undefined)           { fields.push("name = ?");           values.push(name); }
  if (category_id !== undefined)    { fields.push("category_id = ?");    values.push(parseInt(category_id)); }
  if (description !== undefined)    { fields.push("description = ?");    values.push(description); }
  if (brand !== undefined)          { fields.push("brand = ?");          values.push(brand); }
  if (price !== undefined)          { fields.push("price = ?");          values.push(parseFloat(price)); }
  if (original_price !== undefined) { fields.push("original_price = ?"); values.push(parseFloat(original_price)); }
  if (stock !== undefined)          { fields.push("stock = ?");          values.push(parseInt(stock)); }
  if (sku !== undefined)            { fields.push("sku = ?");            values.push(sku); }
  if (weight_kg !== undefined)      { fields.push("weight_kg = ?");      values.push(parseFloat(weight_kg)); }
  if (is_active !== undefined)      { fields.push("is_active = ?");      values.push(is_active ? 1 : 0); }
  if (tags !== undefined) {
    const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : tags.split(",").map(t => t.trim()));
    fields.push("tags = ?");
    values.push(tagsJson);
  }

  if (!fields.length && !req.files?.length) return error(res, "No fields to update.", 400);

  if (fields.length) {
    values.push(id);
    await pool.execute(`UPDATE products SET ${fields.join(", ")} WHERE id = ?`, values);
  }

  // Handle new images
  if (req.files && req.files.length > 0) {
    const [existingImages] = await pool.execute(
      "SELECT COUNT(*) as cnt FROM product_images WHERE product_id = ?", [id]
    );
    const startOrder = existingImages[0].cnt;
    const imageInserts = req.files.map((file, idx) =>
      pool.execute(
        "INSERT INTO product_images (product_id, url, is_primary, sort_order) VALUES (?, ?, ?, ?)",
        [id, file.filename, startOrder === 0 && idx === 0 ? 1 : 0, startOrder + idx]
      )
    );
    await Promise.all(imageInserts);
  }

  const [rows] = await pool.execute("SELECT * FROM products WHERE id = ?", [id]);
  return success(res, { product: rows[0] }, "Product updated.");
});

// ── Delete product ─────────────────────────────────────────
exports.deleteProduct = asyncHandler(async (req, res) => {
  const [result] = await pool.execute(
    "DELETE FROM products WHERE id = ? AND seller_id = ?",
    [req.params.id, req.seller.id]
  );
  if (!result.affectedRows) return error(res, "Product not found.", 404);
  return success(res, null, "Product deleted.");
});

// ── Delete product image ───────────────────────────────────
exports.deleteProductImage = asyncHandler(async (req, res) => {
  const { productId, imageId } = req.params;

  // Verify product belongs to seller
  const [prod] = await pool.execute(
    "SELECT id FROM products WHERE id = ? AND seller_id = ?",
    [productId, req.seller.id]
  );
  if (!prod.length) return error(res, "Product not found.", 404);

  const [result] = await pool.execute(
    "DELETE FROM product_images WHERE id = ? AND product_id = ?",
    [imageId, productId]
  );
  if (!result.affectedRows) return error(res, "Image not found.", 404);

  return success(res, null, "Image deleted.");
});

// ── Seller's own products ──────────────────────────────────
exports.getSellerProducts = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query);

  const [countRows] = await pool.execute(
    "SELECT COUNT(*) as total FROM products WHERE seller_id = ?",
    [req.seller.id]
  );
  const total = countRows[0].total;

  const [products] = await pool.execute(
    `SELECT p.*, c.name AS category_name,
            (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.seller_id = ?
     ORDER BY p.created_at DESC
     LIMIT ? OFFSET ?`,
    [req.seller.id, limit, offset]
  );

  return paginated(res, products, total, page, limit);
});

// ── Add product review ─────────────────────────────────────
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, title, body } = req.body;
  const product_id = parseInt(req.params.id);

  const [existing] = await pool.execute(
    "SELECT id FROM reviews WHERE product_id = ? AND user_id = ?",
    [product_id, req.user.id]
  );
  if (existing.length) return error(res, "You have already reviewed this product.", 409);

  await pool.execute(
    "INSERT INTO reviews (product_id, user_id, rating, title, body) VALUES (?, ?, ?, ?, ?)",
    [product_id, req.user.id, rating, title || null, body || null]
  );

  // Recalculate avg rating
  await pool.execute(
    `UPDATE products SET
       rating_avg = (SELECT AVG(rating) FROM reviews WHERE product_id = ?),
       rating_count = (SELECT COUNT(*) FROM reviews WHERE product_id = ?)
     WHERE id = ?`,
    [product_id, product_id, product_id]
  );

  return success(res, null, "Review submitted.", 201);
});

// ── Get product reviews ────────────────────────────────────
exports.getReviews = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query);
  const product_id = parseInt(req.params.id);

  const [rows] = await pool.execute(
    `SELECT r.id, r.rating, r.title, r.body, r.is_verified, r.created_at,
            u.name AS user_name, u.avatar AS user_avatar
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ?
     ORDER BY r.created_at DESC
     LIMIT ? OFFSET ?`,
    [product_id, limit, offset]
  );

  const [countRows] = await pool.execute(
    "SELECT COUNT(*) as total FROM reviews WHERE product_id = ?", [product_id]
  );

  return paginated(res, rows, countRows[0].total, page, limit);
});

// ── Get categories ─────────────────────────────────────────
exports.getCategories = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT id, name, slug, image FROM categories ORDER BY name ASC"
  );
  return success(res, { categories: rows });
});
