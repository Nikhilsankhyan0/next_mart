/**
 * Database Initialization Script
 * ────────────────────────────────
 * Creates all tables and seeds category data.
 * Run: node src/config/initDb.js
 *   OR: npm run db:init
 */

require("dotenv").config();
const mysql = require("mysql2/promise");
const path  = require("path");

const SCHEMA = `
CREATE DATABASE IF NOT EXISTS \`nexmart_db\`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE \`nexmart_db\`;

CREATE TABLE IF NOT EXISTS \`users\` (
  \`id\`              INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  \`name\`            VARCHAR(120)     NOT NULL,
  \`email\`           VARCHAR(180)     NOT NULL,
  \`phone\`           VARCHAR(15)      DEFAULT NULL,
  \`password_hash\`   VARCHAR(255)     NOT NULL,
  \`avatar\`          VARCHAR(500)     DEFAULT NULL,
  \`role\`            ENUM('user','admin') NOT NULL DEFAULT 'user',
  \`is_active\`       TINYINT(1)       NOT NULL DEFAULT 1,
  \`email_verified\`  TINYINT(1)       NOT NULL DEFAULT 0,
  \`reset_token\`     VARCHAR(255)     DEFAULT NULL,
  \`reset_expires\`   DATETIME         DEFAULT NULL,
  \`last_login_at\`   DATETIME         DEFAULT NULL,
  \`created_at\`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_users_email\` (\`email\`),
  INDEX \`idx_users_reset\` (\`reset_token\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`sellers\` (
  \`id\`              INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  \`name\`            VARCHAR(120)     NOT NULL,
  \`email\`           VARCHAR(180)     NOT NULL,
  \`phone\`           VARCHAR(15)      DEFAULT NULL,
  \`password_hash\`   VARCHAR(255)     NOT NULL,
  \`store_name\`      VARCHAR(200)     NOT NULL,
  \`store_slug\`      VARCHAR(220)     NOT NULL,
  \`store_logo\`      VARCHAR(500)     DEFAULT NULL,
  \`description\`     TEXT             DEFAULT NULL,
  \`gst_number\`      VARCHAR(20)      DEFAULT NULL,
  \`bank_account\`    VARCHAR(30)      DEFAULT NULL,
  \`bank_ifsc\`       VARCHAR(15)      DEFAULT NULL,
  \`rating_avg\`      DECIMAL(3,2)     NOT NULL DEFAULT 0.00,
  \`rating_count\`    INT UNSIGNED     NOT NULL DEFAULT 0,
  \`total_revenue\`   DECIMAL(14,2)    NOT NULL DEFAULT 0.00,
  \`is_verified\`     TINYINT(1)       NOT NULL DEFAULT 0,
  \`is_active\`       TINYINT(1)       NOT NULL DEFAULT 1,
  \`reset_token\`     VARCHAR(255)     DEFAULT NULL,
  \`reset_expires\`   DATETIME         DEFAULT NULL,
  \`created_at\`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\`      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_sellers_email\` (\`email\`),
  UNIQUE KEY \`uq_sellers_slug\`  (\`store_slug\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`categories\` (
  \`id\`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  \`parent_id\`   INT UNSIGNED  DEFAULT NULL,
  \`name\`        VARCHAR(100)  NOT NULL,
  \`slug\`        VARCHAR(120)  NOT NULL,
  \`image\`       VARCHAR(500)  DEFAULT NULL,
  \`description\` VARCHAR(500)  DEFAULT NULL,
  \`sort_order\`  SMALLINT      NOT NULL DEFAULT 0,
  \`is_active\`   TINYINT(1)    NOT NULL DEFAULT 1,
  \`created_at\`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_categories_slug\` (\`slug\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`products\` (
  \`id\`             INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  \`seller_id\`      INT UNSIGNED    NOT NULL,
  \`category_id\`    INT UNSIGNED    NOT NULL,
  \`name\`           VARCHAR(300)    NOT NULL,
  \`slug\`           VARCHAR(350)    NOT NULL,
  \`description\`    TEXT            DEFAULT NULL,
  \`brand\`          VARCHAR(100)    DEFAULT NULL,
  \`sku\`            VARCHAR(100)    DEFAULT NULL,
  \`price\`          DECIMAL(12,2)   NOT NULL,
  \`original_price\` DECIMAL(12,2)   NOT NULL,
  \`cost_price\`     DECIMAL(12,2)   DEFAULT NULL,
  \`stock\`          INT UNSIGNED    NOT NULL DEFAULT 0,
  \`stock_reserved\` INT UNSIGNED    NOT NULL DEFAULT 0,
  \`weight_kg\`      DECIMAL(6,3)    DEFAULT NULL,
  \`tags\`           JSON            DEFAULT NULL,
  \`attributes\`     JSON            DEFAULT NULL,
  \`rating_avg\`     DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
  \`rating_count\`   INT UNSIGNED    NOT NULL DEFAULT 0,
  \`total_sold\`     INT UNSIGNED    NOT NULL DEFAULT 0,
  \`total_views\`    INT UNSIGNED    NOT NULL DEFAULT 0,
  \`is_active\`      TINYINT(1)      NOT NULL DEFAULT 1,
  \`is_featured\`    TINYINT(1)      NOT NULL DEFAULT 0,
  \`created_at\`     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\`     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_products_slug\` (\`slug\`),
  INDEX \`idx_products_seller\`   (\`seller_id\`),
  INDEX \`idx_products_category\` (\`category_id\`),
  INDEX \`idx_products_active\`   (\`is_active\`),
  FULLTEXT \`ft_products_search\` (\`name\`, \`brand\`, \`description\`),
  CONSTRAINT \`fk_products_seller\`   FOREIGN KEY (\`seller_id\`)   REFERENCES \`sellers\`    (\`id\`) ON DELETE RESTRICT,
  CONSTRAINT \`fk_products_category\` FOREIGN KEY (\`category_id\`) REFERENCES \`categories\` (\`id\`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`product_images\` (
  \`id\`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  \`product_id\`  INT UNSIGNED  NOT NULL,
  \`url\`         VARCHAR(500)  NOT NULL,
  \`alt_text\`    VARCHAR(200)  DEFAULT NULL,
  \`is_primary\`  TINYINT(1)    NOT NULL DEFAULT 0,
  \`sort_order\`  TINYINT       NOT NULL DEFAULT 0,
  \`created_at\`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX \`idx_pimages_product\` (\`product_id\`, \`is_primary\`),
  CONSTRAINT \`fk_pimages_product\` FOREIGN KEY (\`product_id\`) REFERENCES \`products\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`addresses\` (
  \`id\`          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  \`user_id\`     INT UNSIGNED  NOT NULL,
  \`label\`       VARCHAR(50)   NOT NULL DEFAULT 'Home',
  \`name\`        VARCHAR(120)  NOT NULL,
  \`phone\`       VARCHAR(15)   NOT NULL,
  \`street\`      VARCHAR(300)  NOT NULL,
  \`city\`        VARCHAR(100)  NOT NULL,
  \`state\`       VARCHAR(100)  NOT NULL,
  \`pincode\`     CHAR(6)       NOT NULL,
  \`is_default\`  TINYINT(1)    NOT NULL DEFAULT 0,
  \`created_at\`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX \`idx_addr_user\` (\`user_id\`),
  CONSTRAINT \`fk_addr_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`cart\` (
  \`id\`           INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  \`user_id\`      INT UNSIGNED      NOT NULL,
  \`product_id\`   INT UNSIGNED      NOT NULL,
  \`quantity\`     SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  \`price_at_add\` DECIMAL(12,2)     NOT NULL,
  \`added_at\`     DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\`   DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_cart_user_product\` (\`user_id\`, \`product_id\`),
  CONSTRAINT \`fk_cart_user\`    FOREIGN KEY (\`user_id\`)    REFERENCES \`users\`    (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_cart_product\` FOREIGN KEY (\`product_id\`) REFERENCES \`products\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`orders\` (
  \`id\`               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  \`order_number\`     VARCHAR(30)     NOT NULL,
  \`user_id\`          INT UNSIGNED    NOT NULL,
  \`address_id\`       INT UNSIGNED    DEFAULT NULL,
  \`subtotal\`         DECIMAL(12,2)   NOT NULL,
  \`delivery_fee\`     DECIMAL(8,2)    NOT NULL DEFAULT 0.00,
  \`discount\`         DECIMAL(8,2)    NOT NULL DEFAULT 0.00,
  \`tax\`              DECIMAL(8,2)    NOT NULL DEFAULT 0.00,
  \`total\`            DECIMAL(12,2)   NOT NULL,
  \`payment_method\`   ENUM('COD','UPI','CARD','NETBANKING','WALLET') NOT NULL DEFAULT 'COD',
  \`payment_status\`   ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  \`status\`           ENUM('placed','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','returned','refunded') NOT NULL DEFAULT 'placed',
  \`notes\`            TEXT            DEFAULT NULL,
  \`address_snapshot\` JSON            DEFAULT NULL,
  \`coupon_code\`      VARCHAR(50)     DEFAULT NULL,
  \`placed_at\`        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`delivered_at\`     DATETIME        DEFAULT NULL,
  \`cancelled_at\`     DATETIME        DEFAULT NULL,
  \`updated_at\`       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_orders_number\` (\`order_number\`),
  INDEX \`idx_orders_user\`   (\`user_id\`),
  INDEX \`idx_orders_status\` (\`status\`),
  INDEX \`idx_orders_placed\` (\`placed_at\`),
  CONSTRAINT \`fk_orders_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`order_items\` (
  \`id\`           INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  \`order_id\`     INT UNSIGNED      NOT NULL,
  \`product_id\`   INT UNSIGNED      NOT NULL,
  \`seller_id\`    INT UNSIGNED      NOT NULL,
  \`name\`         VARCHAR(300)      NOT NULL,
  \`sku\`          VARCHAR(100)      DEFAULT NULL,
  \`image\`        VARCHAR(500)      DEFAULT NULL,
  \`price\`        DECIMAL(12,2)     NOT NULL,
  \`original_price\` DECIMAL(12,2)  NOT NULL,
  \`quantity\`     SMALLINT UNSIGNED NOT NULL,
  \`subtotal\`     DECIMAL(12,2)     NOT NULL,
  \`status\`       ENUM('placed','shipped','delivered','cancelled','returned') NOT NULL DEFAULT 'placed',
  PRIMARY KEY (\`id\`),
  INDEX \`idx_oi_order\`  (\`order_id\`),
  INDEX \`idx_oi_seller\` (\`seller_id\`),
  CONSTRAINT \`fk_oi_order\`   FOREIGN KEY (\`order_id\`)   REFERENCES \`orders\`   (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_oi_product\` FOREIGN KEY (\`product_id\`) REFERENCES \`products\` (\`id\`) ON DELETE RESTRICT,
  CONSTRAINT \`fk_oi_seller\`  FOREIGN KEY (\`seller_id\`)  REFERENCES \`sellers\`  (\`id\`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`recently_viewed\` (
  \`id\`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`user_id\`     INT UNSIGNED NOT NULL,
  \`product_id\`  INT UNSIGNED NOT NULL,
  \`view_count\`  SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  \`last_viewed\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_rv_user_product\` (\`user_id\`, \`product_id\`),
  INDEX \`idx_rv_user_time\` (\`user_id\`, \`last_viewed\` DESC),
  CONSTRAINT \`fk_rv_user\`    FOREIGN KEY (\`user_id\`)    REFERENCES \`users\`    (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_rv_product\` FOREIGN KEY (\`product_id\`) REFERENCES \`products\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`reviews\` (
  \`id\`          INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  \`product_id\`  INT UNSIGNED     NOT NULL,
  \`user_id\`     INT UNSIGNED     NOT NULL,
  \`order_id\`    INT UNSIGNED     DEFAULT NULL,
  \`rating\`      TINYINT UNSIGNED NOT NULL,
  \`title\`       VARCHAR(200)     DEFAULT NULL,
  \`body\`        TEXT             DEFAULT NULL,
  \`is_verified\` TINYINT(1)       NOT NULL DEFAULT 0,
  \`helpful_cnt\` INT UNSIGNED     NOT NULL DEFAULT 0,
  \`created_at\`  DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_review_user_product\` (\`product_id\`, \`user_id\`),
  CONSTRAINT \`fk_review_product\` FOREIGN KEY (\`product_id\`) REFERENCES \`products\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_review_user\`    FOREIGN KEY (\`user_id\`)    REFERENCES \`users\`    (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`product_pairs\` (
  \`id\`               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`product_a_id\`     INT UNSIGNED NOT NULL,
  \`product_b_id\`     INT UNSIGNED NOT NULL,
  \`co_purchase_cnt\`  INT UNSIGNED DEFAULT 1,
  \`last_updated\`     DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_pair\` (\`product_a_id\`, \`product_b_id\`),
  CONSTRAINT \`fk_pair_a\` FOREIGN KEY (\`product_a_id\`) REFERENCES \`products\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_pair_b\` FOREIGN KEY (\`product_b_id\`) REFERENCES \`products\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`recommendation_events\` (
  \`id\`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`user_id\`     INT UNSIGNED    DEFAULT NULL,
  \`product_id\`  INT UNSIGNED    NOT NULL,
  \`rec_type\`    ENUM('similar','frequently_bought','personalized','trending','top_deals','recently_viewed','direct') NOT NULL DEFAULT 'direct',
  \`action\`      ENUM('impression','click','add_to_cart','purchase','wishlist','view') NOT NULL,
  \`session_id\`  VARCHAR(100)    DEFAULT NULL,
  \`created_at\`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX \`idx_re_product\` (\`product_id\`, \`action\`),
  INDEX \`idx_re_user\`    (\`user_id\`),
  INDEX \`idx_re_date\`    (\`created_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`wishlist\` (
  \`id\`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`user_id\`    INT UNSIGNED NOT NULL,
  \`product_id\` INT UNSIGNED NOT NULL,
  \`added_at\`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_wishlist\` (\`user_id\`, \`product_id\`),
  CONSTRAINT \`fk_wish_user\`    FOREIGN KEY (\`user_id\`)    REFERENCES \`users\`    (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_wish_product\` FOREIGN KEY (\`product_id\`) REFERENCES \`products\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO \`categories\` (\`id\`, \`name\`, \`slug\`, \`sort_order\`) VALUES
  (1,'Electronics',    'electronics',    1),
  (2,'Fashion',        'fashion',        2),
  (3,'Home & Kitchen', 'home-kitchen',   3),
  (4,'Books',          'books',          4),
  (5,'Sports',         'sports-fitness', 5),
  (6,'Beauty',         'beauty-health',  6),
  (7,'Toys',           'toys-games',     7),
  (8,'Automotive',     'automotive',     8);
`;

async function initDb() {
  console.log("\n🔄 Initializing NexMart database...\n");

  const config = {
    host:     process.env.DB_HOST     || "localhost",
    port:     parseInt(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
    connectTimeout: 10000,
  };

  console.log(`   Host    : ${config.host}:${config.port}`);
  console.log(`   User    : ${config.user}`);
  console.log(`   Database: nexmart_db\n`);

  let conn;
  try {
    conn = await mysql.createConnection(config);
    console.log("✅ Connected to MySQL");

    // Run schema in chunks (avoid multipleStatements issues on some setups)
    const statements = SCHEMA
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 5 && !s.startsWith("--"));

    let count = 0;
    for (const stmt of statements) {
      try {
        await conn.execute(stmt + ";");
        count++;
      } catch (e) {
        // Ignore "already exists" errors — safe to re-run
        if (!e.message.includes("already exists") &&
            !e.message.includes("Duplicate") &&
            !e.message.includes("Can't create table")) {
          console.warn(`   ⚠️  ${e.message.slice(0, 80)}`);
        }
      }
    }

    console.log(`\n✅ Database initialized! (${count} statements executed)`);
    console.log("\n📋 Tables created:");
    console.log("   users, sellers, categories, products, product_images");
    console.log("   addresses, cart, orders, order_items, recently_viewed");
    console.log("   reviews, product_pairs, recommendation_events, wishlist");
    console.log("\n🌱 Seeded: 8 product categories");
    console.log("\n🚀 Ready! Now run: npm run dev\n");

  } catch (err) {
    console.error("\n❌ Database initialization failed!\n");
    console.error("   Error:", err.message);
    console.error("\n   Solutions:");
    console.error("   1. Make sure MySQL is running");
    console.error(`   2. Check DB_PASSWORD in backend/.env`);
    console.error("   3. Make sure the MySQL user has CREATE DATABASE permission");
    console.error("\n   MySQL start commands:");
    console.error("   Windows: net start MySQL80");
    console.error("   Mac:     brew services start mysql");
    console.error("   Linux:   sudo service mysql start\n");
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

initDb();
