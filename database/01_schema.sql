-- ============================================================
--  NexMart Ecommerce + Recommendation System
--  MySQL 8.0+ Schema
--  Generated: 2024
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- ============================================================
--  DATABASE
-- ============================================================
CREATE DATABASE IF NOT EXISTS `nexmart_db`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `nexmart_db`;


-- ============================================================
--  TABLE 1: users
--  Stores buyer accounts, auth tokens, and profile info
-- ============================================================
CREATE TABLE IF NOT EXISTS `users` (
  `id`              INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  `name`            VARCHAR(120)     NOT NULL,
  `email`           VARCHAR(180)     NOT NULL,
  `phone`           VARCHAR(15)      DEFAULT NULL,
  `password_hash`   VARCHAR(255)     NOT NULL,
  `avatar`          VARCHAR(500)     DEFAULT NULL,
  `role`            ENUM('user','admin') NOT NULL DEFAULT 'user',
  `is_active`       TINYINT(1)       NOT NULL DEFAULT 1,
  `email_verified`  TINYINT(1)       NOT NULL DEFAULT 0,
  `reset_token`     VARCHAR(255)     DEFAULT NULL     COMMENT 'SHA-256 hashed password reset token',
  `reset_expires`   DATETIME         DEFAULT NULL,
  `last_login_at`   DATETIME         DEFAULT NULL,
  `created_at`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email`       (`email`),
  INDEX       `idx_users_phone`     (`phone`),
  INDEX       `idx_users_role`      (`role`),
  INDEX       `idx_users_active`    (`is_active`),
  INDEX       `idx_users_reset`     (`reset_token`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Buyer / admin accounts';


-- ============================================================
--  TABLE 2: sellers
--  Stores seller/merchant accounts and store metadata
-- ============================================================
CREATE TABLE IF NOT EXISTS `sellers` (
  `id`              INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  `name`            VARCHAR(120)     NOT NULL,
  `email`           VARCHAR(180)     NOT NULL,
  `phone`           VARCHAR(15)      DEFAULT NULL,
  `password_hash`   VARCHAR(255)     NOT NULL,
  `store_name`      VARCHAR(200)     NOT NULL,
  `store_slug`      VARCHAR(220)     NOT NULL,
  `store_logo`      VARCHAR(500)     DEFAULT NULL,
  `description`     TEXT             DEFAULT NULL,
  `gst_number`      VARCHAR(20)      DEFAULT NULL,
  `pan_number`      VARCHAR(10)      DEFAULT NULL,
  `bank_account`    VARCHAR(30)      DEFAULT NULL,
  `bank_ifsc`       VARCHAR(15)      DEFAULT NULL,
  `rating_avg`      DECIMAL(3,2)     NOT NULL DEFAULT 0.00,
  `rating_count`    INT UNSIGNED     NOT NULL DEFAULT 0,
  `total_revenue`   DECIMAL(14,2)    NOT NULL DEFAULT 0.00  COMMENT 'Denormalised lifetime revenue',
  `is_verified`     TINYINT(1)       NOT NULL DEFAULT 0,
  `is_active`       TINYINT(1)       NOT NULL DEFAULT 1,
  `reset_token`     VARCHAR(255)     DEFAULT NULL,
  `reset_expires`   DATETIME         DEFAULT NULL,
  `last_login_at`   DATETIME         DEFAULT NULL,
  `created_at`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sellers_email`     (`email`),
  UNIQUE KEY `uq_sellers_slug`      (`store_slug`),
  INDEX       `idx_sellers_active`  (`is_active`, `is_verified`),
  INDEX       `idx_sellers_rating`  (`rating_avg` DESC)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Merchant / seller accounts';


-- ============================================================
--  TABLE 3: categories
--  Self-referencing tree structure (supports sub-categories)
-- ============================================================
CREATE TABLE IF NOT EXISTS `categories` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `parent_id`   INT UNSIGNED  DEFAULT NULL                  COMMENT 'NULL = root category',
  `name`        VARCHAR(100)  NOT NULL,
  `slug`        VARCHAR(120)  NOT NULL,
  `image`       VARCHAR(500)  DEFAULT NULL,
  `description` VARCHAR(500)  DEFAULT NULL,
  `sort_order`  SMALLINT      NOT NULL DEFAULT 0,
  `is_active`   TINYINT(1)    NOT NULL DEFAULT 1,
  `created_at`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug`    (`slug`),
  INDEX       `idx_categories_parent`(`parent_id`),
  INDEX       `idx_categories_active`(`is_active`, `sort_order`),

  CONSTRAINT `fk_categories_parent`
    FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Product category tree (supports nesting)';


-- ============================================================
--  TABLE 4: products
--  Core product catalog with stock and pricing
-- ============================================================
CREATE TABLE IF NOT EXISTS `products` (
  `id`             INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `seller_id`      INT UNSIGNED    NOT NULL,
  `category_id`    INT UNSIGNED    NOT NULL,
  `name`           VARCHAR(300)    NOT NULL,
  `slug`           VARCHAR(350)    NOT NULL,
  `description`    TEXT            DEFAULT NULL,
  `brand`          VARCHAR(100)    DEFAULT NULL,
  `sku`            VARCHAR(100)    DEFAULT NULL             COMMENT 'Seller stock-keeping unit',
  `price`          DECIMAL(12,2)   NOT NULL                 COMMENT 'Current selling price',
  `original_price` DECIMAL(12,2)   NOT NULL                 COMMENT 'MRP / crossed-out price',
  `cost_price`     DECIMAL(12,2)   DEFAULT NULL             COMMENT 'Seller cost (hidden from buyers)',
  `stock`          INT UNSIGNED    NOT NULL DEFAULT 0,
  `stock_reserved` INT UNSIGNED    NOT NULL DEFAULT 0       COMMENT 'Units held in active carts/orders',
  `weight_kg`      DECIMAL(6,3)    DEFAULT NULL,
  `tags`           JSON            DEFAULT NULL             COMMENT '["wireless","audio","premium"]',
  `attributes`     JSON            DEFAULT NULL             COMMENT '{"color":"black","size":"L"}',
  `rating_avg`     DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
  `rating_count`   INT UNSIGNED    NOT NULL DEFAULT 0,
  `total_sold`     INT UNSIGNED    NOT NULL DEFAULT 0       COMMENT 'Lifetime units sold',
  `total_views`    INT UNSIGNED    NOT NULL DEFAULT 0       COMMENT 'Denormalised view count',
  `is_active`      TINYINT(1)      NOT NULL DEFAULT 1,
  `is_featured`    TINYINT(1)      NOT NULL DEFAULT 0,
  `created_at`     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_products_slug`         (`slug`),
  UNIQUE KEY `uq_products_sku_seller`   (`seller_id`, `sku`),
  INDEX       `idx_products_seller`     (`seller_id`),
  INDEX       `idx_products_category`   (`category_id`),
  INDEX       `idx_products_brand`      (`brand`),
  INDEX       `idx_products_price`      (`price`),
  INDEX       `idx_products_stock`      (`stock`),
  INDEX       `idx_products_active`     (`is_active`, `is_featured`),
  INDEX       `idx_products_rating`     (`rating_avg` DESC),
  INDEX       `idx_products_sold`       (`total_sold` DESC),
  FULLTEXT    `ft_products_search`      (`name`, `brand`, `description`) COMMENT 'Full-text search',

  CONSTRAINT `fk_products_seller`
    FOREIGN KEY (`seller_id`)   REFERENCES `sellers`    (`id`) ON DELETE RESTRICT  ON UPDATE CASCADE,
  CONSTRAINT `fk_products_category`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT  ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Product catalogue with stock, pricing, and analytics';


-- ============================================================
--  TABLE 4b: product_images
--  Multi-image support for each product
-- ============================================================
CREATE TABLE IF NOT EXISTS `product_images` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `product_id`  INT UNSIGNED  NOT NULL,
  `url`         VARCHAR(500)  NOT NULL,
  `alt_text`    VARCHAR(200)  DEFAULT NULL,
  `is_primary`  TINYINT(1)    NOT NULL DEFAULT 0,
  `sort_order`  TINYINT       NOT NULL DEFAULT 0,
  `created_at`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_pimages_product` (`product_id`, `is_primary`),

  CONSTRAINT `fk_pimages_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='One-to-many product images';


-- ============================================================
--  TABLE 5: cart
--  Active shopping cart — one row per user+product pair
-- ============================================================
CREATE TABLE IF NOT EXISTS `cart` (
  `id`          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED    NOT NULL,
  `product_id`  INT UNSIGNED    NOT NULL,
  `quantity`    SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `price_at_add` DECIMAL(12,2)  NOT NULL                   COMMENT 'Price when item was added',
  `added_at`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_user_product`  (`user_id`, `product_id`),
  INDEX       `idx_cart_user`        (`user_id`),
  INDEX       `idx_cart_product`     (`product_id`),
  INDEX       `idx_cart_added`       (`added_at`),

  CONSTRAINT `fk_cart_user`
    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE CASCADE  ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE  ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='User shopping cart (persists across sessions)';


-- ============================================================
--  TABLE 6: orders
--  Order header — one row per transaction
-- ============================================================
CREATE TABLE IF NOT EXISTS `orders` (
  `id`               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `order_number`     VARCHAR(30)     NOT NULL                  COMMENT 'Human-readable, e.g. ORD-2024-ABC1',
  `user_id`          INT UNSIGNED    NOT NULL,
  `address_id`       INT UNSIGNED    DEFAULT NULL,
  `subtotal`         DECIMAL(12,2)   NOT NULL,
  `delivery_fee`     DECIMAL(8,2)    NOT NULL DEFAULT 0.00,
  `discount`         DECIMAL(8,2)    NOT NULL DEFAULT 0.00,
  `tax`              DECIMAL(8,2)    NOT NULL DEFAULT 0.00,
  `total`            DECIMAL(12,2)   NOT NULL,
  `payment_method`   ENUM('COD','UPI','CARD','NETBANKING','WALLET') NOT NULL DEFAULT 'COD',
  `payment_status`   ENUM('pending','paid','failed','refunded','partial_refund') NOT NULL DEFAULT 'pending',
  `status`           ENUM('placed','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','returned','refunded')
                                     NOT NULL DEFAULT 'placed',
  `notes`            TEXT            DEFAULT NULL,
  `address_snapshot` JSON            DEFAULT NULL              COMMENT 'Address copy at order time',
  `coupon_code`      VARCHAR(50)     DEFAULT NULL,
  `ip_address`       VARCHAR(45)     DEFAULT NULL,
  `placed_at`        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `confirmed_at`     DATETIME        DEFAULT NULL,
  `shipped_at`       DATETIME        DEFAULT NULL,
  `delivered_at`     DATETIME        DEFAULT NULL,
  `cancelled_at`     DATETIME        DEFAULT NULL,
  `updated_at`       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_number`       (`order_number`),
  INDEX       `idx_orders_user`       (`user_id`),
  INDEX       `idx_orders_status`     (`status`),
  INDEX       `idx_orders_payment`    (`payment_status`),
  INDEX       `idx_orders_placed`     (`placed_at`),
  INDEX       `idx_orders_month`      (YEAR(`placed_at`), MONTH(`placed_at`))   COMMENT 'Functional index for monthly analytics',

  CONSTRAINT `fk_orders_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Order header — one row per transaction';


-- ============================================================
--  TABLE 7: order_items
--  Line items for each order (one row per product per order)
-- ============================================================
CREATE TABLE IF NOT EXISTS `order_items` (
  `id`          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `order_id`    INT UNSIGNED    NOT NULL,
  `product_id`  INT UNSIGNED    NOT NULL,
  `seller_id`   INT UNSIGNED    NOT NULL,
  `name`        VARCHAR(300)    NOT NULL                   COMMENT 'Snapshot of product name at purchase time',
  `sku`         VARCHAR(100)    DEFAULT NULL,
  `image`       VARCHAR(500)    DEFAULT NULL,
  `price`       DECIMAL(12,2)   NOT NULL                   COMMENT 'Unit price at purchase time',
  `original_price` DECIMAL(12,2) NOT NULL,
  `quantity`    SMALLINT UNSIGNED NOT NULL,
  `subtotal`    DECIMAL(12,2)   NOT NULL                   COMMENT 'price * quantity',
  `status`      ENUM('placed','shipped','delivered','cancelled','returned')
                                NOT NULL DEFAULT 'placed',
  `review_id`   INT UNSIGNED    DEFAULT NULL               COMMENT 'FK to reviews if user reviewed',

  PRIMARY KEY (`id`),
  INDEX `idx_oi_order`      (`order_id`),
  INDEX `idx_oi_product`    (`product_id`),
  INDEX `idx_oi_seller`     (`seller_id`),
  INDEX `idx_oi_status`     (`status`),

  CONSTRAINT `fk_oi_order`
    FOREIGN KEY (`order_id`)   REFERENCES `orders`   (`id`) ON DELETE CASCADE  ON UPDATE CASCADE,
  CONSTRAINT `fk_oi_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_oi_seller`
    FOREIGN KEY (`seller_id`)  REFERENCES `sellers`  (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Order line items — snapshot of product at purchase time';


-- ============================================================
--  TABLE 8: product_views  (Recently Viewed tracking)
--  Granular view-event log + aggregated recently_viewed helper
-- ============================================================
CREATE TABLE IF NOT EXISTS `product_views` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED    DEFAULT NULL               COMMENT 'NULL = anonymous session',
  `product_id`  INT UNSIGNED    NOT NULL,
  `session_id`  VARCHAR(100)    DEFAULT NULL,
  `source`      ENUM('search','category','recommendation','direct','social','email','ads')
                                DEFAULT 'direct'           COMMENT 'Traffic source',
  `duration_s`  SMALLINT UNSIGNED DEFAULT NULL             COMMENT 'Seconds spent on product page',
  `device`      ENUM('desktop','mobile','tablet') DEFAULT 'desktop',
  `viewed_at`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_pv_user`       (`user_id`, `viewed_at` DESC),
  INDEX `idx_pv_product`    (`product_id`, `viewed_at` DESC),
  INDEX `idx_pv_session`    (`session_id`),
  INDEX `idx_pv_date`       (`viewed_at`),

  CONSTRAINT `fk_pv_user`
    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_pv_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE  ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Granular product view events for recommendation engine';


-- ============================================================
--  TABLE 8b: recently_viewed  (deduplicated, most-recent-first)
--  Materialised view equivalent — updated on every view event
-- ============================================================
CREATE TABLE IF NOT EXISTS `recently_viewed` (
  `id`          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED    NOT NULL,
  `product_id`  INT UNSIGNED    NOT NULL,
  `view_count`  SMALLINT UNSIGNED NOT NULL DEFAULT 1       COMMENT 'How many times user viewed this product',
  `last_viewed` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rv_user_product`   (`user_id`, `product_id`),
  INDEX       `idx_rv_user_time`    (`user_id`, `last_viewed` DESC),

  CONSTRAINT `fk_rv_user`
    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rv_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Deduplicated recently-viewed list per user (max 50 rows/user kept via application)';


-- ============================================================
--  TABLE 9: recommendations
--  Pre-computed recommendation pairs (any algo type)
-- ============================================================
CREATE TABLE IF NOT EXISTS `recommendations` (
  `id`              INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `source_product_id` INT UNSIGNED  NOT NULL                 COMMENT 'The product being viewed / anchor',
  `recommended_product_id` INT UNSIGNED NOT NULL             COMMENT 'The suggested product',
  `rec_type`        ENUM('similar','frequently_bought','personalized','trending','new_arrival','cross_sell','up_sell')
                                    NOT NULL,
  `score`           DECIMAL(8,4)    NOT NULL DEFAULT 0.0000  COMMENT 'Similarity / relevance score (0–1)',
  `algorithm`       VARCHAR(50)     DEFAULT 'co_purchase'    COMMENT 'e.g. co_purchase, content_based, cf',
  `co_purchase_cnt` INT UNSIGNED    NOT NULL DEFAULT 0        COMMENT 'Times both products bought together',
  `is_active`       TINYINT(1)      NOT NULL DEFAULT 1,
  `generated_at`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at`      DATETIME        DEFAULT NULL              COMMENT 'NULL = never expires',

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rec_pair_type`       (`source_product_id`, `recommended_product_id`, `rec_type`),
  INDEX       `idx_rec_source`        (`source_product_id`, `rec_type`, `score` DESC),
  INDEX       `idx_rec_type_score`    (`rec_type`, `score` DESC),
  INDEX       `idx_rec_active`        (`is_active`, `expires_at`),

  CONSTRAINT `fk_rec_source`
    FOREIGN KEY (`source_product_id`)      REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rec_target`
    FOREIGN KEY (`recommended_product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Pre-computed product recommendation pairs for all algorithm types';


-- ============================================================
--  TABLE 10: interactions
--  Full funnel tracking: impression → click → add-to-cart → purchase
-- ============================================================
CREATE TABLE IF NOT EXISTS `interactions` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED    DEFAULT NULL,
  `product_id`  INT UNSIGNED    NOT NULL,
  `session_id`  VARCHAR(100)    DEFAULT NULL,
  `rec_type`    ENUM('similar','frequently_bought','personalized','trending','new_arrival','cross_sell','up_sell','search','category','direct')
                                NOT NULL DEFAULT 'direct',
  `action`      ENUM('impression','click','add_to_cart','remove_from_cart','wishlist','purchase','review')
                                NOT NULL,
  `source_product_id` INT UNSIGNED DEFAULT NULL             COMMENT 'Which product triggered this recommendation',
  `order_id`    INT UNSIGNED    DEFAULT NULL                COMMENT 'Filled on purchase action',
  `value`       DECIMAL(12,2)   DEFAULT NULL                COMMENT 'Revenue value for purchase actions',
  `position`    TINYINT UNSIGNED DEFAULT NULL               COMMENT 'Rank position in recommendation list',
  `page`        VARCHAR(100)    DEFAULT NULL                COMMENT '/product/123, /home, /cart',
  `device`      ENUM('desktop','mobile','tablet') DEFAULT 'desktop',
  `created_at`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_int_user`       (`user_id`, `created_at` DESC),
  INDEX `idx_int_product`    (`product_id`, `action`),
  INDEX `idx_int_session`    (`session_id`),
  INDEX `idx_int_action`     (`action`, `created_at`),
  INDEX `idx_int_rec_type`   (`rec_type`, `action`),
  INDEX `idx_int_order`      (`order_id`),
  INDEX `idx_int_date`       (`created_at`),

  CONSTRAINT `fk_int_user`
    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_int_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE  ON UPDATE CASCADE,
  CONSTRAINT `fk_int_order`
    FOREIGN KEY (`order_id`)   REFERENCES `orders`   (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Full funnel event log: impression → click → cart → purchase';


-- ============================================================
--  SUPPORTING TABLES
-- ============================================================

-- User delivery addresses
CREATE TABLE IF NOT EXISTS `addresses` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED  NOT NULL,
  `label`       VARCHAR(50)   NOT NULL DEFAULT 'Home',
  `name`        VARCHAR(120)  NOT NULL,
  `phone`       VARCHAR(15)   NOT NULL,
  `street`      VARCHAR(300)  NOT NULL,
  `city`        VARCHAR(100)  NOT NULL,
  `state`       VARCHAR(100)  NOT NULL,
  `pincode`     CHAR(6)       NOT NULL,
  `is_default`  TINYINT(1)    NOT NULL DEFAULT 0,
  `created_at`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_addr_user` (`user_id`, `is_default` DESC),

  CONSTRAINT `fk_addr_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Product reviews & ratings
CREATE TABLE IF NOT EXISTS `reviews` (
  `id`          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `product_id`  INT UNSIGNED    NOT NULL,
  `user_id`     INT UNSIGNED    NOT NULL,
  `order_id`    INT UNSIGNED    DEFAULT NULL,
  `rating`      TINYINT UNSIGNED NOT NULL                  COMMENT '1–5',
  `title`       VARCHAR(200)    DEFAULT NULL,
  `body`        TEXT            DEFAULT NULL,
  `images`      JSON            DEFAULT NULL,
  `is_verified` TINYINT(1)      NOT NULL DEFAULT 0         COMMENT '1 = verified purchase',
  `helpful_cnt` INT UNSIGNED    NOT NULL DEFAULT 0,
  `created_at`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_review_user_product` (`product_id`, `user_id`),
  INDEX `idx_review_product` (`product_id`, `rating`),
  INDEX `idx_review_user`    (`user_id`),

  CONSTRAINT `fk_review_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE  ON UPDATE CASCADE,
  CONSTRAINT `fk_review_user`
    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE CASCADE  ON UPDATE CASCADE,
  CONSTRAINT `chk_review_rating`
    CHECK (`rating` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Wishlist
CREATE TABLE IF NOT EXISTS `wishlist` (
  `id`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `user_id`     INT UNSIGNED  NOT NULL,
  `product_id`  INT UNSIGNED  NOT NULL,
  `added_at`    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlist_user_product` (`user_id`, `product_id`),
  INDEX `idx_wish_user` (`user_id`),

  CONSTRAINT `fk_wish_user`    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_wish_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
