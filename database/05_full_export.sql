-- ============================================================
--  NexMart Ecommerce + Recommendation System
--  FULL EXPORT — Single File
--  MySQL 8.0+
--  Run: mysql -u root -p < 05_full_export.sql
-- ============================================================

-- ===== 01_schema.sql =====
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

-- ===== 02_dummy_data.sql =====
-- ============================================================
--  NexMart — Dummy / Seed Data
--  Realistic Indian ecommerce sample data
-- ============================================================

USE `nexmart_db`;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
--  USERS  (password_hash = bcrypt of "Password@123")
-- ============================================================
INSERT INTO `users`
  (`id`,`name`,`email`,`phone`,`password_hash`,`role`,`is_active`,`email_verified`,`last_login_at`,`created_at`)
VALUES
  (1,'Ravi Kumar',        'ravi.kumar@gmail.com',    '9876543210','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-28 10:30:00','2024-01-15 09:00:00'),
  (2,'Priya Sharma',      'priya.sharma@yahoo.com',  '9845123456','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-27 14:22:00','2024-01-20 11:15:00'),
  (3,'Amit Singh',        'amit.singh@hotmail.com',  '9901234567','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-26 18:05:00','2024-02-01 08:30:00'),
  (4,'Sneha Gupta',       'sneha.gupta@gmail.com',   '9934567890','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-25 09:15:00','2024-02-10 13:45:00'),
  (5,'Vikram Nair',       'vikram.nair@gmail.com',   '9867890123','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-24 21:00:00','2024-02-15 16:20:00'),
  (6,'Ananya Reddy',      'ananya.reddy@gmail.com',  '9890123456','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-23 11:30:00','2024-03-01 10:00:00'),
  (7,'Rahul Mehta',       'rahul.mehta@outlook.com', '9812345678','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-22 08:45:00','2024-03-10 14:30:00'),
  (8,'Kavya Krishnan',    'kavya.k@gmail.com',       '9756789012','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-21 16:20:00','2024-03-20 09:15:00'),
  (9,'Deepak Joshi',      'deepak.joshi@gmail.com',  '9823456789','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,0,'2024-05-20 12:10:00','2024-04-01 11:00:00'),
  (10,'Meera Iyer',       'meera.iyer@gmail.com',    '9834567890','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-19 19:30:00','2024-04-10 15:45:00'),
  (11,'Arjun Patel',      'arjun.patel@gmail.com',   '9878901234','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-18 07:50:00','2024-04-15 08:30:00'),
  (12,'Pooja Verma',      'pooja.verma@gmail.com',   '9845678901','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','user', 1,1,'2024-05-17 13:40:00','2024-04-20 12:00:00'),
  (99,'Admin NexMart',    'admin@nexmart.in',         '9999999999','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','admin',1,1,'2024-05-28 08:00:00','2024-01-01 00:00:00');

-- ============================================================
--  SELLERS
-- ============================================================
INSERT INTO `sellers`
  (`id`,`name`,`email`,`phone`,`password_hash`,`store_name`,`store_slug`,`description`,`gst_number`,`rating_avg`,`rating_count`,`total_revenue`,`is_verified`,`is_active`,`created_at`)
VALUES
  (1,'Rohan Choudhary',  'rohan@techstoreindia.com',  '9811122233','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','TechStore India','techstore-india','Premium electronics and gadgets at best prices','27AADCB2230M1ZP',4.7,1842,4150000.00,1,1,'2024-01-05 10:00:00'),
  (2,'Sunita Fashion',   'sunita@stylebazaar.com',    '9822233344','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','Style Bazaar',  'style-bazaar',  'Trendy Indian and western wear for all',        '07AAECF4341B1ZT',4.3, 956, 890000.00,1,1,'2024-01-10 11:00:00'),
  (3,'Kitchen King',     'info@kitchenking.com',      '9833344455','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','Kitchen King',  'kitchen-king',  'Everything for your modern kitchen',            '29AAHCK1234M1ZK',4.5, 621, 620000.00,1,1,'2024-01-20 09:00:00'),
  (4,'BookWorld',        'books@bookworld.in',        '9844455566','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','Book World',    'book-world',    'Your one-stop shop for books of all genres',   '06AABCB3456M1ZB',4.6, 432,  85000.00,1,1,'2024-02-01 08:00:00'),
  (5,'SportZone',        'info@sportzone.com',        '9855566677','$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa','Sport Zone',    'sport-zone',    'Sports gear and fitness equipment',            '24AADCS5678M1ZS',4.4, 287, 245000.00,0,1,'2024-02-15 10:00:00');

-- ============================================================
--  CATEGORIES  (level 1 roots, then children)
-- ============================================================
INSERT INTO `categories` (`id`,`parent_id`,`name`,`slug`,`sort_order`) VALUES
  -- Root categories
  (1, NULL,'Electronics',     'electronics',      1),
  (2, NULL,'Fashion',         'fashion',          2),
  (3, NULL,'Home & Kitchen',  'home-kitchen',     3),
  (4, NULL,'Books',           'books',            4),
  (5, NULL,'Sports & Fitness','sports-fitness',   5),
  (6, NULL,'Beauty & Health', 'beauty-health',    6),
  (7, NULL,'Toys & Games',    'toys-games',       7),
  (8, NULL,'Automotive',      'automotive',       8),
  -- Sub-categories: Electronics
  (11,1,   'Smartphones',     'smartphones',      1),
  (12,1,   'Laptops',         'laptops',          2),
  (13,1,   'Audio',           'audio',            3),
  (14,1,   'Televisions',     'televisions',      4),
  (15,1,   'Cameras',         'cameras',          5),
  -- Sub-categories: Fashion
  (21,2,   'Men\'s Clothing', 'mens-clothing',    1),
  (22,2,   'Women\'s Clothing','womens-clothing', 2),
  (23,2,   'Footwear',        'footwear',         3),
  -- Sub-categories: Home
  (31,3,   'Kitchen Appliances','kitchen-appliances',1),
  (32,3,   'Furniture',       'furniture',        2),
  (33,3,   'Cleaning',        'cleaning',         3);

-- ============================================================
--  PRODUCTS
-- ============================================================
INSERT INTO `products`
  (`id`,`seller_id`,`category_id`,`name`,`slug`,`description`,`brand`,`sku`,`price`,`original_price`,`stock`,`tags`,`rating_avg`,`rating_count`,`total_sold`,`total_views`,`is_active`,`is_featured`)
VALUES
  -- Electronics: Audio (cat 13)
  (1, 1,13,'Sony WH-1000XM5 Wireless Noise Cancelling Headphones','sony-wh1000xm5',
   'Industry-leading noise cancellation with Dual Noise Sensor technology and LDAC for 30hr battery life.',
   'Sony','SONY-WH1000XM5',24999,34999,142,'["wireless","noise-cancelling","audio","premium","bluetooth"]',
   4.8,2341,892,15420,1,1),

  (2, 1,11,'Apple iPhone 15 Pro Max 256GB Natural Titanium','apple-iphone-15-pro-max-256',
   'A17 Pro chip. Titanium design. 48MP Main camera. USB 3 speeds. Up to 29hr video playback.',
   'Apple','APPL-IP15PM-256',134900,139900,58,'["smartphone","apple","5g","titanium","ios"]',
   4.9,5821,412,28340,1,1),

  (3, 5,23,'Nike Air Max 270 React Running Shoes (Black/White)','nike-airmax-270-react-bk',
   'The Nike Air Max 270 React combines two of Nike''s greatest innovations into one shoe.',
   'Nike','NIKE-AM270-BK-42',8999,12999,218,'["shoes","running","sports","nike","air-max"]',
   4.5,1204,1089,8760,1,0),

  (4, 1,14,'Samsung 55" Crystal 4K Ultra HD Smart TV UA55AU7700','samsung-55-4k-ua55au7700',
   'Crystal Processor 4K. PurColor. HDR. Alexa Built-in. 3 HDMI, 1 USB.',
   'Samsung','SAMS-TV55AU7700',47990,64990,34,'["tv","4k","smart-tv","samsung","oled"]',
   4.6,876,234,6540,1,1),

  (5, 3,31,'Instant Pot Duo 7-in-1 Electric Pressure Cooker 6L','instant-pot-duo-6l',
   '7-in-1 functionality: Pressure Cooker, Slow Cooker, Rice Cooker, Steamer, Sauté, Yogurt Maker, Warmer.',
   'Instant Pot','IPT-DUO-6L',6499,9999,267,'["pressure-cooker","kitchen","instant-pot","7-in-1"]',
   4.6,3421,1456,9870,1,1),

  (6, 2,21,'Levi''s Men''s 511 Slim Fit Jeans (Dark Stonewash)','levis-511-slim-dark-stonewash',
   'The 511 slim fit sits below the waist and is slim through the thigh and leg opening.',
   'Levi''s','LEVIS-511-DSW-32',3499,4999,523,'["jeans","denim","slim-fit","levis","fashion"]',
   4.4,2109,2341,7650,1,0),

  (7, 1,12,'Apple MacBook Air M2 13-inch 8GB 256GB Midnight','apple-macbook-air-m2-midnight',
   'Supercharged by the next-generation M2 chip. With MagSafe charging, fanless design, 18hr battery.',
   'Apple','APPL-MBA-M2-256',99900,114900,45,'["laptop","apple","m2","macbook","macos"]',
   4.9,4201,289,19870,1,1),

  (8, 1,33,'Dyson V15 Detect Absolute Cordless Vacuum Cleaner','dyson-v15-detect-absolute',
   'Laser Detect technology reveals invisible dust. Piezo sensor counts and sizes particles.',
   'Dyson','DYSN-V15-DETECT',52900,64900,19,'["vacuum","cordless","dyson","cleaning","home"]',
   4.7,987,167,4320,1,0),

  (9, 4,4,'The Psychology of Money by Morgan Housel (Paperback)','psychology-of-money-housel',
   'Timeless lessons on wealth, greed, and happiness by one of Wall Street Journal''s best columnists.',
   'Jaico Publishing','BOOK-PSYMNY-PB',399,599,1840,'["book","finance","self-help","bestseller","money"]',
   4.8,8932,7821,24560,1,1),

  (10,2,22,'Maybelline New York Fit Me Foundation SPF 18 (220 Natural Beige)','maybelline-fitme-foundation-220',
   'Natural finish. Pore-minimising. Dermatologist tested. SPF 18. Available in 16 shades.',
   'Maybelline','MAYB-FITME-220',449,699,892,'["foundation","makeup","beauty","maybelline","spf"]',
   4.3,5431,4567,11230,1,0),

  (11,1,13,'Bose QuietComfort 45 Bluetooth Wireless Headphones','bose-quietcomfort-45',
   'High-fidelity audio. TriPort acoustic architecture. 24-hr battery. Comfortable fit.',
   'Bose','BOSE-QC45-BLK',26900,31900,67,'["wireless","noise-cancelling","audio","bose","bluetooth"]',
   4.7,1876,543,8940,1,0),

  (12,5,5, 'Boldfit Pro Resistance Bands Set (5 Bands + Carry Bag)','boldfit-resistance-bands-set',
   'Set of 5 loop bands with varying resistance levels. Ideal for yoga, pilates, home workouts.',
   'Boldfit','BLDF-RESBAND-SET',699,1299,1243,'["resistance-bands","fitness","workout","yoga","gym"]',
   4.4,2187,3456,6780,1,0),

  (13,3,31,'Philips HD4938 1500W Induction Cooktop','philips-hd4938-induction',
   '1500W rapid induction heating. Keep-warm function. Auto-off safety. Compatible with all induction-safe cookware.',
   'Philips','PHIL-HD4938',2499,3499,456,'["induction","kitchen","philips","cooktop","appliance"]',
   4.5,1654,1876,7890,1,0),

  (14,2,23,'Puma Men''s Softride Running Shoes (Black-Silver)','puma-softride-men-black-silver',
   'Softride foam cushioning. Breathable mesh upper. Lightweight EVA outsole. Ideal for daily running.',
   'Puma','PUMA-SFTRD-BK-41',3999,5999,389,'["shoes","running","puma","sports","men"]',
   4.3,987,876,4560,1,0),

  (15,4,4, 'Atomic Habits by James Clear (Paperback)','atomic-habits-james-clear',
   'Tiny Changes, Remarkable Results. #1 New York Times bestseller. Transform your habits.',
   'Random House','BOOK-ATOMHAB-PB',449,650,2341,'["book","self-help","habits","bestseller","productivity"]',
   4.9,12453,10234,32100,1,1),

  (16,1,11,'Samsung Galaxy S24 Ultra 256GB Titanium Black','samsung-galaxy-s24-ultra-256',
   'Galaxy AI. 200MP ProVisual Engine. Titanium frame. S Pen included. 5000mAh battery.',
   'Samsung','SAMS-S24U-256-BLK',124999,129999,73,'["smartphone","samsung","5g","s-pen","galaxy"]',
   4.8,3241,356,16780,1,1),

  (17,3,31,'Prestige Iris 750W Mixer Grinder 3 Jars','prestige-iris-750w-mixer',
   '750W motor. 3 jars (1.5L liquidising, 1L dry grinding, 0.4L chutney). SS blades. 5-yr motor warranty.',
   'Prestige','PRST-IRIS-750W',2299,3299,678,'["mixer","grinder","kitchen","prestige","appliance"]',
   4.4,3456,4321,12340,1,0),

  (18,5,5, 'Decathlon Kiprun KS900 Light Running Shoes','decathlon-kiprun-ks900-light',
   'Lightweight (220g). Energy-return Foam. Breathable mesh. Designed for road running.',
   'Decathlon','DCAT-KIPRUN-KS900',4999,6499,234,'["shoes","running","decathlon","lightweight","road-running"]',
   4.5,1234,987,5670,1,0);

-- ============================================================
--  PRODUCT IMAGES
-- ============================================================
INSERT INTO `product_images` (`product_id`,`url`,`is_primary`,`sort_order`) VALUES
  (1,'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600',1,0),
  (1,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',0,1),
  (2,'https://images.unsplash.com/photo-1695048133142-1a20484bce71?w=600',1,0),
  (3,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',1,0),
  (4,'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600',1,0),
  (5,'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600',1,0),
  (6,'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600',1,0),
  (7,'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',1,0),
  (8,'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',1,0),
  (9,'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',1,0),
  (10,'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600',1,0),
  (11,'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=600',1,0),
  (12,'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600',1,0),
  (15,'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',1,0),
  (16,'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600',1,0);

-- ============================================================
--  ADDRESSES
-- ============================================================
INSERT INTO `addresses` (`user_id`,`label`,`name`,`phone`,`street`,`city`,`state`,`pincode`,`is_default`) VALUES
  (1,'Home',  'Ravi Kumar',   '9876543210','42 MG Road, Near Bus Stand', 'Shimla',    'Himachal Pradesh','171001',1),
  (1,'Office','Ravi Kumar',   '9876543210','Plot 7, Sector 17, Tech Park','Chandigarh','Punjab',          '160017',0),
  (2,'Home',  'Priya Sharma', '9845123456','101 Koramangala 5th Block',   'Bengaluru', 'Karnataka',       '560095',1),
  (3,'Home',  'Amit Singh',   '9901234567','C-45 Defence Colony',          'New Delhi',  'Delhi',           '110024',1),
  (4,'Home',  'Sneha Gupta',  '9934567890','88 Anna Nagar East',           'Chennai',    'Tamil Nadu',      '600102',1),
  (5,'Home',  'Vikram Nair',  '9867890123','Flat 3B, Marine Lines',        'Mumbai',     'Maharashtra',     '400020',1);

-- ============================================================
--  ORDERS + ORDER ITEMS  (last 6 months of sample data)
-- ============================================================
INSERT INTO `orders`
  (`id`,`order_number`,`user_id`,`subtotal`,`delivery_fee`,`discount`,`total`,`payment_method`,`payment_status`,`status`,`address_snapshot`,`placed_at`,`delivered_at`)
VALUES
  (1, 'ORD-2024-A1B2', 1, 25398.00,    0.00, 0.00, 25398.00,  'COD', 'pending',  'delivered',  '{"name":"Ravi Kumar","phone":"9876543210","city":"Shimla","pincode":"171001"}',   '2024-05-01 10:30:00','2024-05-04 14:00:00'),
  (2, 'ORD-2024-C3D4', 2, 99900.00,    0.00, 0.00, 99900.00,  'UPI', 'paid',     'delivered',  '{"name":"Priya Sharma","phone":"9845123456","city":"Bengaluru","pincode":"560095"}','2024-05-03 14:22:00','2024-05-06 11:30:00'),
  (3, 'ORD-2024-E5F6', 3, 8999.00,    49.00, 0.00,  9048.00,  'COD', 'pending',  'shipped',    '{"name":"Amit Singh","phone":"9901234567","city":"New Delhi","pincode":"110024"}',  '2024-05-10 09:15:00', NULL),
  (4, 'ORD-2024-G7H8', 4, 47990.00,    0.00, 2000.00,45990.00,'CARD','paid',     'delivered',  '{"name":"Sneha Gupta","phone":"9934567890","city":"Chennai","pincode":"600102"}',   '2024-05-12 18:00:00','2024-05-15 16:00:00'),
  (5, 'ORD-2024-I9J0', 5, 6499.00,    49.00, 0.00,  6548.00,  'COD', 'pending',  'placed',     '{"name":"Vikram Nair","phone":"9867890123","city":"Mumbai","pincode":"400020"}',    '2024-05-14 11:30:00', NULL),
  (6, 'ORD-2024-K1L2', 1, 399.00,     49.00, 0.00,   448.00,  'COD', 'pending',  'delivered',  '{"name":"Ravi Kumar","phone":"9876543210","city":"Shimla","pincode":"171001"}',     '2024-05-15 08:00:00','2024-05-18 13:00:00'),
  (7, 'ORD-2024-M3N4', 6, 134900.00,   0.00, 5000.00,129900.00,'UPI','paid',     'delivered',  '{"name":"Ananya Reddy","city":"Hyderabad","pincode":"500081"}',                    '2024-05-16 13:45:00','2024-05-19 15:00:00'),
  (8, 'ORD-2024-O5P6', 7, 3898.00,    49.00, 0.00,  3947.00,  'COD', 'pending',  'delivered',  '{"name":"Rahul Mehta","city":"Pune","pincode":"411001"}',                          '2024-05-18 16:20:00','2024-05-21 12:00:00'),
  (9, 'ORD-2024-Q7R8', 8, 26900.00,    0.00, 0.00, 26900.00,  'CARD','paid',     'processing', '{"name":"Kavya Krishnan","city":"Kochi","pincode":"682001"}',                      '2024-05-20 09:00:00', NULL),
  (10,'ORD-2024-S9T0', 2, 8697.00,    49.00, 0.00,  8746.00,  'COD', 'pending',  'shipped',    '{"name":"Priya Sharma","city":"Bengaluru","pincode":"560095"}',                    '2024-05-22 12:30:00', NULL),
  (11,'ORD-2024-U1V2', 3, 24999.00,    0.00, 0.00, 24999.00,  'UPI', 'paid',     'delivered',  '{"name":"Amit Singh","city":"New Delhi","pincode":"110024"}',                      '2024-04-05 10:00:00','2024-04-08 14:00:00'),
  (12,'ORD-2024-W3X4', 10,2948.00,    49.00, 0.00,  2997.00,  'COD', 'pending',  'delivered',  '{"name":"Meera Iyer","city":"Chennai","pincode":"600001"}',                        '2024-04-10 14:00:00','2024-04-13 11:00:00'),
  (13,'ORD-2024-Y5Z6', 11,124999.00,   0.00, 0.00,124999.00,  'CARD','paid',     'delivered',  '{"name":"Arjun Patel","city":"Ahmedabad","pincode":"380001"}',                     '2024-04-15 09:30:00','2024-04-18 16:00:00'),
  (14,'ORD-2024-AA12', 4, 699.00,     49.00, 0.00,   748.00,  'COD', 'pending',  'cancelled',  '{"name":"Sneha Gupta","city":"Chennai","pincode":"600102"}',                       '2024-04-20 11:00:00', NULL),
  (15,'ORD-2024-BB34', 1, 52900.00,    0.00, 0.00, 52900.00,  'UPI', 'paid',     'delivered',  '{"name":"Ravi Kumar","city":"Shimla","pincode":"171001"}',                         '2024-03-10 10:00:00','2024-03-13 14:00:00');

INSERT INTO `order_items`
  (`order_id`,`product_id`,`seller_id`,`name`,`sku`,`price`,`original_price`,`quantity`,`subtotal`,`status`)
VALUES
  -- Order 1: Headphones + Book
  (1, 1, 1,'Sony WH-1000XM5',          'SONY-WH1000XM5',24999,34999,1,24999,'delivered'),
  (1, 9, 4,'The Psychology of Money',   'BOOK-PSYMNY-PB',  399,  599,1,  399,'delivered'),
  -- Order 2: MacBook
  (2, 7, 1,'Apple MacBook Air M2',      'APPL-MBA-M2-256',99900,114900,1,99900,'delivered'),
  -- Order 3: Nike Shoes
  (3, 3, 5,'Nike Air Max 270 React',    'NIKE-AM270-BK-42',8999,12999,1,8999,'shipped'),
  -- Order 4: Samsung TV
  (4, 4, 1,'Samsung 55" 4K Smart TV',   'SAMS-TV55AU7700',47990,64990,1,47990,'delivered'),
  -- Order 5: Instant Pot
  (5, 5, 3,'Instant Pot Duo 6L',        'IPT-DUO-6L',      6499, 9999,1,6499,'placed'),
  -- Order 6: Book
  (6, 9, 4,'The Psychology of Money',   'BOOK-PSYMNY-PB',   399,  599,1, 399,'delivered'),
  -- Order 7: iPhone 15 Pro Max
  (7, 2, 1,'Apple iPhone 15 Pro Max',   'APPL-IP15PM-256',134900,139900,1,134900,'delivered'),
  -- Order 8: Levi's + Foundation
  (8, 6, 2,'Levi''s 511 Slim Fit Jeans','LEVIS-511-DSW-32', 3499, 4999,1,3499,'delivered'),
  (8,10, 2,'Maybelline Fit Me Foundation','MAYB-FITME-220',  399,  699,1, 399,'delivered'),
  -- Order 9: Bose Headphones
  (9,11, 1,'Bose QuietComfort 45',      'BOSE-QC45-BLK',  26900,31900,1,26900,'processing'),
  -- Order 10: Resistance Bands x2 + Shoes
  (10,12,5,'Boldfit Resistance Bands',  'BLDF-RESBAND-SET',  699,1299,3,2097,'shipped'),
  (10,14,2,'Puma Softride Running Shoes','PUMA-SFTRD-BK-41',3999,5999,1,3999,'shipped'),
  (10,15,4,'Atomic Habits',             'BOOK-ATOMHAB-PB',   449,  650,1, 449,'shipped'),
  -- Order 11: Sony Headphones
  (11,1, 1,'Sony WH-1000XM5',          'SONY-WH1000XM5',24999,34999,1,24999,'delivered'),
  -- Order 12: Books
  (12,9, 4,'The Psychology of Money',   'BOOK-PSYMNY-PB',  399,  599,2, 798,'delivered'),
  (12,15,4,'Atomic Habits',             'BOOK-ATOMHAB-PB', 449,  650,1, 449,'delivered'),
  -- Order 13: Samsung S24 Ultra
  (13,16,1,'Samsung Galaxy S24 Ultra',  'SAMS-S24U-256-BLK',124999,129999,1,124999,'delivered'),
  -- Order 14: Resistance Bands (cancelled)
  (14,12,5,'Boldfit Resistance Bands',  'BLDF-RESBAND-SET',  699,1299,1, 699,'cancelled'),
  -- Order 15: Dyson Vacuum
  (15,8, 1,'Dyson V15 Detect Absolute','DYSN-V15-DETECT', 52900,64900,1,52900,'delivered');

-- ============================================================
--  CART  (active items for some users)
-- ============================================================
INSERT INTO `cart` (`user_id`,`product_id`,`quantity`,`price_at_add`) VALUES
  (1,  7,  1, 99900.00),   -- Ravi looking at MacBook
  (1,  4,  1, 47990.00),   -- and Samsung TV
  (2,  1,  1, 24999.00),   -- Priya wants Sony headphones
  (3, 16,  1,124999.00),   -- Amit eyeing S24 Ultra
  (4,  5,  1,  6499.00),   -- Sneha wants Instant Pot
  (4, 13,  1,  2499.00),   -- and Philips Induction
  (5, 15,  2,   449.00),   -- Vikram buying 2 Atomic Habits
  (6, 12,  1,   699.00),   -- Ananya adding resistance bands
  (7, 18,  1,  4999.00);   -- Rahul looking at Decathlon shoes

-- ============================================================
--  PRODUCT VIEWS  (event log — last 30 days sample)
-- ============================================================
INSERT INTO `product_views` (`user_id`,`product_id`,`session_id`,`source`,`duration_s`,`device`,`viewed_at`) VALUES
  (1, 1, 'sess_rv001','search',  182,'desktop','2024-05-27 09:10:00'),
  (1, 7, 'sess_rv001','category',254,'desktop','2024-05-27 09:18:00'),
  (1, 2, 'sess_rv001','recommendation',89,'desktop','2024-05-27 09:25:00'),
  (1, 4, 'sess_rv001','category',310,'desktop','2024-05-27 10:00:00'),
  (2, 7, 'sess_rv002','search',  420,'mobile', '2024-05-26 14:05:00'),
  (2, 1, 'sess_rv002','recommendation',55,'mobile','2024-05-26 14:12:00'),
  (2, 11,'sess_rv002','similar', 200,'mobile', '2024-05-26 14:20:00'),
  (3, 16,'sess_rv003','search',  380,'desktop','2024-05-25 18:30:00'),
  (3, 2, 'sess_rv003','category',145,'desktop','2024-05-25 18:45:00'),
  (4, 5, 'sess_rv004','search',  270,'mobile', '2024-05-24 11:00:00'),
  (4, 13,'sess_rv004','similar', 180,'mobile', '2024-05-24 11:15:00'),
  (4, 17,'sess_rv004','frequently_bought',95,'mobile','2024-05-24 11:22:00'),
  (5, 15,'sess_rv005','search',  500,'desktop','2024-05-23 20:10:00'),
  (5, 9, 'sess_rv005','similar', 320,'desktop','2024-05-23 20:22:00'),
  (6, 12,'sess_rv006','category',150,'mobile', '2024-05-22 08:30:00'),
  (6, 3, 'sess_rv006','search',  210,'mobile', '2024-05-22 08:42:00'),
  (7, 18,'sess_rv007','search',  180,'desktop','2024-05-21 17:00:00'),
  (7, 3, 'sess_rv007','similar', 140,'desktop','2024-05-21 17:12:00'),
  (8, 11,'sess_rv008','search',  290,'tablet', '2024-05-20 09:30:00'),
  (8, 1, 'sess_rv008','recommendation',175,'tablet','2024-05-20 09:42:00'),
  -- Anonymous views
  (NULL,9, 'sess_anon01','search',120,'mobile','2024-05-28 06:00:00'),
  (NULL,15,'sess_anon01','similar',90,'mobile','2024-05-28 06:08:00'),
  (NULL,1, 'sess_anon02','category',200,'desktop','2024-05-28 07:30:00');

-- ============================================================
--  RECENTLY VIEWED  (deduplicated per user)
-- ============================================================
INSERT INTO `recently_viewed` (`user_id`,`product_id`,`view_count`,`last_viewed`) VALUES
  (1,  4, 2,'2024-05-27 10:00:00'),
  (1,  2, 1,'2024-05-27 09:25:00'),
  (1,  7, 3,'2024-05-27 09:18:00'),
  (1,  1, 5,'2024-05-27 09:10:00'),
  (2, 11, 1,'2024-05-26 14:20:00'),
  (2,  1, 2,'2024-05-26 14:12:00'),
  (2,  7, 4,'2024-05-26 14:05:00'),
  (3,  2, 1,'2024-05-25 18:45:00'),
  (3, 16, 2,'2024-05-25 18:30:00'),
  (4, 17, 1,'2024-05-24 11:22:00'),
  (4, 13, 1,'2024-05-24 11:15:00'),
  (4,  5, 3,'2024-05-24 11:00:00'),
  (5,  9, 1,'2024-05-23 20:22:00'),
  (5, 15, 2,'2024-05-23 20:10:00'),
  (6,  3, 1,'2024-05-22 08:42:00'),
  (6, 12, 1,'2024-05-22 08:30:00'),
  (7,  3, 1,'2024-05-21 17:12:00'),
  (7, 18, 1,'2024-05-21 17:00:00'),
  (8,  1, 1,'2024-05-20 09:42:00'),
  (8, 11, 1,'2024-05-20 09:30:00');

-- ============================================================
--  RECOMMENDATIONS  (pre-computed pairs)
-- ============================================================
INSERT INTO `recommendations`
  (`source_product_id`,`recommended_product_id`,`rec_type`,`score`,`algorithm`,`co_purchase_cnt`)
VALUES
  -- Sony WH-1000XM5 → similar audio products
  (1, 11,'similar',           0.9200,'content_based',  0),
  (1,  9,'frequently_bought', 0.8800,'co_purchase',   42),   -- headphones + book
  (1, 15,'frequently_bought', 0.6500,'co_purchase',   18),
  (1,  7,'cross_sell',        0.7200,'collaborative',  0),   -- headphones → MacBook
  -- iPhone 15 Pro Max → similar & FBT
  (2, 16,'similar',           0.9500,'content_based',  0),
  (2,  7,'frequently_bought', 0.8200,'co_purchase',   35),   -- phone + MacBook
  (2,  1,'frequently_bought', 0.7800,'co_purchase',   28),   -- phone + headphones
  (2, 11,'similar',           0.7400,'content_based',  0),
  -- MacBook → similar & FBT
  (7,  2,'similar',           0.8800,'content_based',  0),
  (7, 16,'similar',           0.8000,'content_based',  0),
  (7,  1,'frequently_bought', 0.8500,'co_purchase',   51),
  (7,  9,'frequently_bought', 0.7000,'co_purchase',   23),
  -- Instant Pot → similar kitchen products
  (5, 13,'similar',           0.8700,'content_based',  0),
  (5, 17,'similar',           0.8200,'content_based',  0),
  (5, 13,'frequently_bought', 0.9100,'co_purchase',   67),
  (5, 17,'frequently_bought', 0.7800,'co_purchase',   34),
  -- Nike Shoes → similar footwear
  (3, 14,'similar',           0.8900,'content_based',  0),
  (3, 18,'similar',           0.8600,'content_based',  0),
  (3, 12,'frequently_bought', 0.7200,'co_purchase',   29),   -- shoes + resistance bands
  -- Books → similar + FBT
  (9, 15,'similar',           0.9400,'content_based',  0),
  (9, 15,'frequently_bought', 0.9200,'co_purchase',   89),
  (15, 9,'similar',           0.9400,'content_based',  0),
  (15, 9,'frequently_bought', 0.9200,'co_purchase',   89),
  -- Samsung TV → similar
  (4, 16,'cross_sell',        0.6800,'collaborative',  0),
  (4,  7,'frequently_bought', 0.5900,'co_purchase',   12),
  -- Trending / personalized (source_product = 0 convention not applicable; use category recs)
  (1,  7,'personalized',      0.8100,'collaborative',  0),
  (7,  2,'personalized',      0.8700,'collaborative',  0),
  (9, 15,'personalized',      0.9100,'collaborative',  0);

-- ============================================================
--  INTERACTIONS  (full funnel events)
-- ============================================================
INSERT INTO `interactions`
  (`user_id`,`product_id`,`session_id`,`rec_type`,`action`,`source_product_id`,`order_id`,`value`,`position`,`page`,`device`,`created_at`)
VALUES
  -- Impressions from recommendation widget on product page
  (1, 11,'sess_rv001','similar',        'impression',1,   NULL,NULL,   1,'/product/1','desktop','2024-05-27 09:10:00'),
  (1,  9,'sess_rv001','frequently_bought','impression',1, NULL,NULL,   1,'/product/1','desktop','2024-05-27 09:10:00'),
  (1,  9,'sess_rv001','frequently_bought','click',     1, NULL,NULL,   1,'/product/1','desktop','2024-05-27 09:12:00'),
  (1,  7,'sess_rv001','similar',        'impression',2,   NULL,NULL,   1,'/product/2','desktop','2024-05-27 09:25:00'),
  (1,  7,'sess_rv001','similar',        'click',      2,  NULL,NULL,   1,'/product/2','desktop','2024-05-27 09:26:00'),
  (1,  7,'sess_rv001','similar',        'add_to_cart',2,  NULL,NULL,   1,'/product/2','desktop','2024-05-27 09:27:00'),
  -- User 2 interactions
  (2,  1,'sess_rv002','recommendation', 'impression',7,   NULL,NULL,   2,'/product/7','mobile', '2024-05-26 14:12:00'),
  (2,  1,'sess_rv002','recommendation', 'click',     7,   NULL,NULL,   2,'/product/7','mobile', '2024-05-26 14:13:00'),
  (2, 11,'sess_rv002','similar',        'impression',1,   NULL,NULL,   1,'/product/1','mobile', '2024-05-26 14:20:00'),
  -- Purchases tied to orders
  (1,  1,'sess_ord01','direct',         'purchase',  NULL,1,   24999.00,NULL,'/checkout','desktop','2024-05-01 10:30:00'),
  (1,  9,'sess_ord01','direct',         'purchase',  NULL,1,     399.00,NULL,'/checkout','desktop','2024-05-01 10:30:00'),
  (2,  7,'sess_ord02','direct',         'purchase',  NULL,2,   99900.00,NULL,'/checkout','mobile', '2024-05-03 14:22:00'),
  (3,  3,'sess_ord03','direct',         'purchase',  NULL,3,    8999.00,NULL,'/checkout','desktop','2024-05-10 09:15:00'),
  (4,  4,'sess_ord04','direct',         'purchase',  NULL,4,   47990.00,NULL,'/checkout','mobile', '2024-05-12 18:00:00'),
  (6,  2,'sess_ord07','direct',         'purchase',  NULL,7,  134900.00,NULL,'/checkout','desktop','2024-05-16 13:45:00'),
  -- Wishlist actions
  (1, 16,'sess_rv001','search',         'wishlist',  NULL,NULL,NULL,   NULL,'/products','desktop','2024-05-27 09:30:00'),
  (2,  4,'sess_rv002','category',       'wishlist',  NULL,NULL,NULL,   NULL,'/products','mobile', '2024-05-26 14:30:00'),
  (3, 15,'sess_rv003','recommendation', 'wishlist',  NULL,NULL,NULL,   NULL,'/product/9','desktop','2024-05-25 19:00:00');

-- ============================================================
--  REVIEWS
-- ============================================================
INSERT INTO `reviews`
  (`product_id`,`user_id`,`order_id`,`rating`,`title`,`body`,`is_verified`,`helpful_cnt`)
VALUES
  (1, 1, 1, 5,'Best headphones I''ve ever owned!',
   'Incredible noise cancellation. Perfect for WFH and travel. Battery easily lasts 30 hours. Worth every rupee.',
   1, 42),
  (9, 1, 6, 5,'Changed how I think about money',
   'Clear, engaging, and practical. Morgan Housel breaks down complex finance concepts beautifully.',
   1, 89),
  (7, 2, 2, 5,'Blazing fast and silent as a whisper',
   'M2 chip is a beast. No fan noise. Display is gorgeous. Best laptop for the price in India.',
   1, 67),
  (3, 3, 3, 4,'Great shoes, runs a bit large',
   'Very comfortable cushioning. The React foam absorbs impact well. Order half a size down.',
   1, 23),
  (4, 4, 4, 5,'Stunning picture quality',
   'Crystal processor makes a huge difference. Blacks are deep, colours vivid. Alexa integration works flawlessly.',
   1, 38),
  (2, 6, 7, 5,'Worth the premium price',
   'The A17 Pro chip is incredibly fast. Camera system is unbeatable. Build quality is top notch.',
   1, 112),
  (15,5, NULL,5,'Best book for building habits',
   'James Clear makes habit formation science understandable. Changed my morning routine completely.',
   0, 156);

-- ============================================================
--  WISHLIST
-- ============================================================
INSERT INTO `wishlist` (`user_id`,`product_id`) VALUES
  (1, 16),(1, 11),(2, 4),(2, 1),(3, 15),(4, 7),(5, 2),(6, 3),(7, 9),(8, 7);

SET FOREIGN_KEY_CHECKS = 1;

-- ===== 03_queries.sql =====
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

-- ===== 04_indexes_triggers.sql =====
-- ============================================================
--  NexMart — Index Optimisation, Triggers & Performance
-- ============================================================

USE `nexmart_db`;

-- ============================================================
--  SECTION I: COMPOSITE INDEX ADDITIONS
--  (Created after tables exist — add if not already defined)
-- ============================================================

-- Products: price range within category (for filter queries)
ALTER TABLE `products`
  ADD INDEX IF NOT EXISTS `idx_products_cat_price`   (`category_id`, `price`),
  ADD INDEX IF NOT EXISTS `idx_products_cat_rating`  (`category_id`, `rating_avg` DESC),
  ADD INDEX IF NOT EXISTS `idx_products_cat_sold`    (`category_id`, `total_sold` DESC),
  ADD INDEX IF NOT EXISTS `idx_products_seller_active`(`seller_id`,  `is_active`);

-- Orders: user + status + date (most common access pattern)
ALTER TABLE `orders`
  ADD INDEX IF NOT EXISTS `idx_orders_user_status`   (`user_id`,  `status`),
  ADD INDEX IF NOT EXISTS `idx_orders_user_placed`   (`user_id`,  `placed_at` DESC);

-- Order items: seller analytics
ALTER TABLE `order_items`
  ADD INDEX IF NOT EXISTS `idx_oi_seller_product`    (`seller_id`, `product_id`),
  ADD INDEX IF NOT EXISTS `idx_oi_order_status`      (`order_id`,  `status`);

-- Recommendations: lookup by source + type + score
ALTER TABLE `recommendations`
  ADD INDEX IF NOT EXISTS `idx_rec_fbt_cnt`          (`rec_type`,  `co_purchase_cnt` DESC),
  ADD INDEX IF NOT EXISTS `idx_rec_src_active_score` (`source_product_id`, `is_active`, `score` DESC);

-- Interactions: seller product analytics
ALTER TABLE `interactions`
  ADD INDEX IF NOT EXISTS `idx_int_product_action_date` (`product_id`, `action`, `created_at`);

-- Product views: quick user history fetch
ALTER TABLE `product_views`
  ADD INDEX IF NOT EXISTS `idx_pv_user_product`     (`user_id`, `product_id`);


-- ============================================================
--  SECTION J: TRIGGERS
-- ============================================================

DELIMITER $$

-- ── J1. Auto-update product rating after INSERT review ────
DROP TRIGGER IF EXISTS `trg_review_insert` $$
CREATE TRIGGER `trg_review_insert`
AFTER INSERT ON `reviews`
FOR EACH ROW
BEGIN
  UPDATE products
  SET
    rating_avg   = (SELECT ROUND(AVG(rating), 2) FROM reviews WHERE product_id = NEW.product_id),
    rating_count = (SELECT COUNT(*) FROM reviews WHERE product_id = NEW.product_id)
  WHERE id = NEW.product_id;
END $$

-- ── J2. Auto-update product rating after UPDATE review ────
DROP TRIGGER IF EXISTS `trg_review_update` $$
CREATE TRIGGER `trg_review_update`
AFTER UPDATE ON `reviews`
FOR EACH ROW
BEGIN
  UPDATE products
  SET
    rating_avg   = (SELECT ROUND(AVG(rating), 2) FROM reviews WHERE product_id = NEW.product_id),
    rating_count = (SELECT COUNT(*) FROM reviews WHERE product_id = NEW.product_id)
  WHERE id = NEW.product_id;
END $$

-- ── J3. Auto-update product rating after DELETE review ────
DROP TRIGGER IF EXISTS `trg_review_delete` $$
CREATE TRIGGER `trg_review_delete`
AFTER DELETE ON `reviews`
FOR EACH ROW
BEGIN
  UPDATE products
  SET
    rating_avg   = COALESCE((SELECT ROUND(AVG(rating), 2) FROM reviews WHERE product_id = OLD.product_id), 0),
    rating_count = (SELECT COUNT(*) FROM reviews WHERE product_id = OLD.product_id)
  WHERE id = OLD.product_id;
END $$

-- ── J4. Increment product total_views on view insert ─────
DROP TRIGGER IF EXISTS `trg_product_view_insert` $$
CREATE TRIGGER `trg_product_view_insert`
AFTER INSERT ON `product_views`
FOR EACH ROW
BEGIN
  -- Increment denormalised counter
  UPDATE products SET total_views = total_views + 1 WHERE id = NEW.product_id;

  -- Upsert recently_viewed for authenticated users
  IF NEW.user_id IS NOT NULL THEN
    INSERT INTO recently_viewed (user_id, product_id, view_count, last_viewed)
    VALUES (NEW.user_id, NEW.product_id, 1, NEW.viewed_at)
    ON DUPLICATE KEY UPDATE
      view_count  = view_count + 1,
      last_viewed = NEW.viewed_at;
  END IF;
END $$

-- ── J5. On order delivered: update seller total_revenue ───
DROP TRIGGER IF EXISTS `trg_order_status_update` $$
CREATE TRIGGER `trg_order_status_update`
AFTER UPDATE ON `orders`
FOR EACH ROW
BEGIN
  -- When order transitions to delivered, credit seller revenue
  IF OLD.status != 'delivered' AND NEW.status = 'delivered' THEN
    UPDATE sellers s
    JOIN order_items oi ON oi.seller_id = s.id AND oi.order_id = NEW.id
    SET s.total_revenue = s.total_revenue + oi.subtotal;
  END IF;

  -- When order is cancelled after being counted, reverse stock
  IF OLD.status IN ('placed','confirmed','processing') AND NEW.status = 'cancelled' THEN
    UPDATE products p
    JOIN order_items oi ON oi.product_id = p.id AND oi.order_id = NEW.id
    SET p.stock      = p.stock + oi.quantity,
        p.total_sold = GREATEST(0, p.total_sold - oi.quantity);
  END IF;
END $$

-- ── J6. Enforce max 50 recently-viewed items per user ─────
DROP TRIGGER IF EXISTS `trg_rv_limit` $$
CREATE TRIGGER `trg_rv_limit`
AFTER INSERT ON `recently_viewed`
FOR EACH ROW
BEGIN
  -- Delete oldest entries beyond limit of 50 per user
  DELETE FROM recently_viewed
  WHERE user_id = NEW.user_id
    AND id NOT IN (
      SELECT id FROM (
        SELECT id FROM recently_viewed
        WHERE user_id = NEW.user_id
        ORDER BY last_viewed DESC
        LIMIT 50
      ) AS keep_rows
    );
END $$

DELIMITER ;


-- ============================================================
--  SECTION K: QUERY OPTIMISATION EXAMPLES
-- ============================================================

-- ── K1. EXPLAIN for product listing (verify index use) ────
EXPLAIN FORMAT=JSON
SELECT p.id, p.name, p.price, p.rating_avg, pi.url
FROM products p
LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE p.category_id = 13
  AND p.is_active = 1
  AND p.price BETWEEN 1000 AND 50000
ORDER BY p.rating_avg DESC
LIMIT 20;

-- ── K2. EXPLAIN for recently viewed lookup ────────────────
EXPLAIN
SELECT rv.product_id, rv.last_viewed
FROM recently_viewed rv
WHERE rv.user_id = 1
ORDER BY rv.last_viewed DESC
LIMIT 8;

-- ── K3. EXPLAIN for co-purchase recommendation ────────────
EXPLAIN
SELECT r.recommended_product_id, r.score, r.co_purchase_cnt
FROM recommendations r
WHERE r.source_product_id = 1
  AND r.rec_type = 'frequently_bought'
  AND r.is_active = 1
ORDER BY r.co_purchase_cnt DESC
LIMIT 4;

-- ── K4. Full-text product search ─────────────────────────
-- Faster than LIKE '%query%' for large catalogues
SELECT
  p.id,
  p.name,
  p.brand,
  p.price,
  MATCH(p.name, p.brand, p.description) AGAINST ('wireless headphones' IN NATURAL LANGUAGE MODE) AS relevance_score
FROM products p
WHERE MATCH(p.name, p.brand, p.description) AGAINST ('wireless headphones' IN NATURAL LANGUAGE MODE)
  AND p.is_active = 1
ORDER BY relevance_score DESC
LIMIT 10;

-- Boolean mode full-text (must have 'headphones', prefer 'wireless')
SELECT
  p.id,
  p.name,
  p.brand,
  p.price,
  MATCH(p.name, p.brand, p.description) AGAINST ('+headphones wireless -wired' IN BOOLEAN MODE) AS score
FROM products p
WHERE MATCH(p.name, p.brand, p.description) AGAINST ('+headphones wireless -wired' IN BOOLEAN MODE)
  AND p.is_active = 1
LIMIT 10;


-- ============================================================
--  SECTION L: MAINTENANCE QUERIES
-- ============================================================

-- ── L1. Analyse table statistics ─────────────────────────
ANALYZE TABLE users, sellers, products, orders, order_items, interactions, recently_viewed, recommendations;

-- ── L2. Table sizes in MB ─────────────────────────────────
SELECT
  table_name                                  AS `table`,
  ROUND(data_length / 1024 / 1024, 3)        AS data_mb,
  ROUND(index_length / 1024 / 1024, 3)       AS index_mb,
  ROUND((data_length + index_length) / 1024 / 1024, 3) AS total_mb,
  table_rows                                  AS estimated_rows
FROM information_schema.tables
WHERE table_schema = 'nexmart_db'
ORDER BY (data_length + index_length) DESC;

-- ── L3. Show all indexes on key tables ───────────────────
SHOW INDEX FROM products;
SHOW INDEX FROM recommendations;
SHOW INDEX FROM interactions;
SHOW INDEX FROM recently_viewed;

-- ── L4. Find slow / missing index opportunities ───────────
SELECT
  object_schema,
  object_name,
  index_name,
  count_read,
  count_write,
  count_fetch
FROM performance_schema.table_io_waits_summary_by_index_usage
WHERE object_schema = 'nexmart_db'
ORDER BY count_read DESC
LIMIT 20;

-- ── L5. Clean up expired recommendations ─────────────────
DELETE FROM recommendations
WHERE expires_at IS NOT NULL AND expires_at < NOW();

-- ── L6. Archive old product_views (keep last 90 days) ─────
-- (Run as a scheduled event or cron)
DELETE FROM product_views
WHERE viewed_at < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- ── L7. Archive old interactions (keep last 180 days) ─────
DELETE FROM interactions
WHERE created_at < DATE_SUB(NOW(), INTERVAL 180 DAY)
  AND action NOT IN ('purchase');  -- always keep purchase events


-- ============================================================
--  SECTION M: MYSQL EVENT SCHEDULER (automated jobs)
-- ============================================================

-- Enable event scheduler
SET GLOBAL event_scheduler = ON;

DELIMITER $$

-- ── M1. Refresh co-purchase recommendations every 6 hours
DROP EVENT IF EXISTS `evt_refresh_copurchase` $$
CREATE EVENT `evt_refresh_copurchase`
ON SCHEDULE EVERY 6 HOUR
STARTS NOW()
DO
BEGIN
  CALL sp_refresh_product_pairs();
END $$

-- ── M2. Clean up expired recommendations daily ────────────
DROP EVENT IF EXISTS `evt_cleanup_recs` $$
CREATE EVENT `evt_cleanup_recs`
ON SCHEDULE EVERY 1 DAY
STARTS NOW()
DO
BEGIN
  DELETE FROM recommendations
  WHERE expires_at IS NOT NULL AND expires_at < NOW();
END $$

-- ── M3. Archive old view events weekly ───────────────────
DROP EVENT IF EXISTS `evt_archive_views` $$
CREATE EVENT `evt_archive_views`
ON SCHEDULE EVERY 1 WEEK
STARTS NOW()
DO
BEGIN
  DELETE FROM product_views
  WHERE viewed_at < DATE_SUB(NOW(), INTERVAL 90 DAY);

  DELETE FROM interactions
  WHERE created_at < DATE_SUB(NOW(), INTERVAL 180 DAY)
    AND action NOT IN ('purchase');
END $$

DELIMITER ;
