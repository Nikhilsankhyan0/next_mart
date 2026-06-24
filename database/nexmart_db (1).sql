-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 24, 2026 at 12:39 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `nexmart_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `addresses`
--

CREATE TABLE `addresses` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `label` varchar(50) NOT NULL DEFAULT 'Home',
  `name` varchar(120) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `street` varchar(300) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `pincode` char(6) NOT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `addresses`
--

INSERT INTO `addresses` (`id`, `user_id`, `label`, `name`, `phone`, `street`, `city`, `state`, `pincode`, `is_default`, `created_at`) VALUES
(1, 1, 'Home', 'Ravi Kumar', '9876543210', '42 MG Road, Near Bus Stand', 'Shimla', 'Himachal Pradesh', '171001', 1, '2026-06-14 11:21:20'),
(2, 1, 'Office', 'Ravi Kumar', '9876543210', 'Plot 7, Sector 17, Tech Park', 'Chandigarh', 'Punjab', '160017', 0, '2026-06-14 11:21:20'),
(3, 2, 'Home', 'Priya Sharma', '9845123456', '101 Koramangala 5th Block', 'Bengaluru', 'Karnataka', '560095', 1, '2026-06-14 11:21:20'),
(4, 3, 'Home', 'Amit Singh', '9901234567', 'C-45 Defence Colony', 'New Delhi', 'Delhi', '110024', 1, '2026-06-14 11:21:20'),
(5, 4, 'Home', 'Sneha Gupta', '9934567890', '88 Anna Nagar East', 'Chennai', 'Tamil Nadu', '600102', 1, '2026-06-14 11:21:20'),
(6, 5, 'Home', 'Vikram Nair', '9867890123', 'Flat 3B, Marine Lines', 'Mumbai', 'Maharashtra', '400020', 1, '2026-06-14 11:21:20'),
(7, 1, 'Home', 'Ravi Kumar', '9876543210', '42 MG Road, Near Bus Stand', 'Shimla', 'Himachal Pradesh', '171001', 1, '2026-06-18 21:47:48'),
(8, 1, 'Office', 'Ravi Kumar', '9876543210', 'Plot 7, Sector 17, Tech Park', 'Chandigarh', 'Punjab', '160017', 0, '2026-06-18 21:47:48'),
(9, 2, 'Home', 'Priya Sharma', '9845123456', '101 Koramangala 5th Block', 'Bengaluru', 'Karnataka', '560095', 1, '2026-06-18 21:47:48'),
(10, 3, 'Home', 'Amit Singh', '9901234567', 'C-45 Defence Colony', 'New Delhi', 'Delhi', '110024', 1, '2026-06-18 21:47:48'),
(11, 4, 'Home', 'Sneha Gupta', '9934567890', '88 Anna Nagar East', 'Chennai', 'Tamil Nadu', '600102', 1, '2026-06-18 21:47:48'),
(12, 5, 'Home', 'Vikram Nair', '9867890123', 'Flat 3B, Marine Lines', 'Mumbai', 'Maharashtra', '400020', 1, '2026-06-18 21:47:48');

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `quantity` smallint(5) UNSIGNED NOT NULL DEFAULT 1,
  `price_at_add` decimal(12,2) NOT NULL COMMENT 'Price when item was added',
  `added_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User shopping cart (persists across sessions)';

--
-- Dumping data for table `cart`
--

INSERT INTO `cart` (`id`, `user_id`, `product_id`, `quantity`, `price_at_add`, `added_at`, `updated_at`) VALUES
(1, 1, 7, 1, 99900.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(2, 1, 4, 1, 47990.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(3, 2, 1, 1, 24999.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(4, 3, 16, 1, 124999.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(5, 4, 5, 1, 6499.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(6, 4, 13, 1, 2499.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(7, 5, 15, 2, 449.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(8, 6, 12, 1, 699.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(9, 7, 18, 1, 4999.00, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(21, 101, 9, 2, 0.00, '2026-06-18 22:00:06', '2026-06-18 22:00:17'),
(23, 101, 2, 1, 0.00, '2026-06-21 09:49:00', '2026-06-21 09:49:00');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(10) UNSIGNED NOT NULL,
  `parent_id` int(10) UNSIGNED DEFAULT NULL COMMENT 'NULL = root category',
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `image` varchar(500) DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `sort_order` smallint(6) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Product category tree (supports nesting)';

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `parent_id`, `name`, `slug`, `image`, `description`, `sort_order`, `is_active`, `created_at`) VALUES
(1, NULL, 'Electronics', 'electronics', NULL, NULL, 1, 1, '2026-06-14 11:21:20'),
(2, NULL, 'Fashion', 'fashion', NULL, NULL, 2, 1, '2026-06-14 11:21:20'),
(3, NULL, 'Home & Kitchen', 'home-kitchen', NULL, NULL, 3, 1, '2026-06-14 11:21:20'),
(4, NULL, 'Books', 'books', NULL, NULL, 4, 1, '2026-06-14 11:21:20'),
(5, NULL, 'Sports & Fitness', 'sports-fitness', NULL, NULL, 5, 1, '2026-06-14 11:21:20'),
(6, NULL, 'Beauty & Health', 'beauty-health', NULL, NULL, 6, 1, '2026-06-14 11:21:20'),
(7, NULL, 'Toys & Games', 'toys-games', NULL, NULL, 7, 1, '2026-06-14 11:21:20'),
(8, NULL, 'Automotive', 'automotive', NULL, NULL, 8, 1, '2026-06-14 11:21:20'),
(11, 1, 'Smartphones', 'smartphones', NULL, NULL, 1, 1, '2026-06-14 11:21:20'),
(12, 1, 'Laptops', 'laptops', NULL, NULL, 2, 1, '2026-06-14 11:21:20'),
(13, 1, 'Audio', 'audio', NULL, NULL, 3, 1, '2026-06-14 11:21:20'),
(14, 1, 'Televisions', 'televisions', NULL, NULL, 4, 1, '2026-06-14 11:21:20'),
(15, 1, 'Cameras', 'cameras', NULL, NULL, 5, 1, '2026-06-14 11:21:20'),
(21, 2, 'Men\'s Clothing', 'mens-clothing', NULL, NULL, 1, 1, '2026-06-14 11:21:20'),
(22, 2, 'Women\'s Clothing', 'womens-clothing', NULL, NULL, 2, 1, '2026-06-14 11:21:20'),
(23, 2, 'Footwear', 'footwear', NULL, NULL, 3, 1, '2026-06-14 11:21:20'),
(31, 3, 'Kitchen Appliances', 'kitchen-appliances', NULL, NULL, 1, 1, '2026-06-14 11:21:20'),
(32, 3, 'Furniture', 'furniture', NULL, NULL, 2, 1, '2026-06-14 11:21:20'),
(33, 3, 'Cleaning', 'cleaning', NULL, NULL, 3, 1, '2026-06-14 11:21:20');

-- --------------------------------------------------------

--
-- Table structure for table `interactions`
--

CREATE TABLE `interactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `session_id` varchar(100) DEFAULT NULL,
  `rec_type` enum('similar','frequently_bought','personalized','trending','new_arrival','cross_sell','up_sell','search','category','direct') NOT NULL DEFAULT 'direct',
  `action` enum('impression','click','add_to_cart','remove_from_cart','wishlist','purchase','review') NOT NULL,
  `source_product_id` int(10) UNSIGNED DEFAULT NULL COMMENT 'Which product triggered this recommendation',
  `order_id` int(10) UNSIGNED DEFAULT NULL COMMENT 'Filled on purchase action',
  `value` decimal(12,2) DEFAULT NULL COMMENT 'Revenue value for purchase actions',
  `position` tinyint(3) UNSIGNED DEFAULT NULL COMMENT 'Rank position in recommendation list',
  `page` varchar(100) DEFAULT NULL COMMENT '/product/123, /home, /cart',
  `device` enum('desktop','mobile','tablet') DEFAULT 'desktop',
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Full funnel event log: impression → click → cart → purchase';

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_number` varchar(50) NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `address_id` int(10) UNSIGNED DEFAULT NULL,
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `delivery_fee` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `payment_method` varchar(20) NOT NULL DEFAULT 'COD',
  `payment_status` enum('pending','paid','failed','refunded') DEFAULT 'pending',
  `status` enum('placed','confirmed','shipped','delivered','cancelled','returned') DEFAULT 'placed',
  `address_snapshot` longtext DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `placed_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_number`, `user_id`, `address_id`, `subtotal`, `delivery_fee`, `total`, `payment_method`, `payment_status`, `status`, `address_snapshot`, `notes`, `placed_at`) VALUES
(1, 'ORD-MQDF2ABT-31PE', 100, NULL, 234800.00, 0.00, 234800.00, 'COD', 'pending', 'placed', '{\"name\":\"Nikhil Sankhyan\",\"phone\":\"8894425304\",\"street\":\"Bhadrog , PO naswal , Teh Ghumarwin 174021, Bilaspur , HImachal Pradesh , India\",\"city\":\"Ghumarwin\",\"state\":\"Himachal Pradesh\",\"pincode\":\"174021\"}', NULL, '2026-06-14 12:11:52'),
(2, 'ORD-MQNAKVQ5-2FCS', 102, NULL, 898.00, 0.00, 898.00, 'COD', 'pending', 'placed', '{\"name\":\"Nikhil Sankhyan\",\"phone\":\"8894425304\",\"street\":\"Bhadrog , PO naswal , Teh Ghumarwin 174021, Bilaspur , HImachal Pradesh , India\",\"city\":\"Ghumarwin\",\"state\":\"Himachal Pradesh\",\"pincode\":\"174021\"}', NULL, '2026-06-21 10:04:03');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `seller_id` int(10) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `image` varchar(500) DEFAULT NULL,
  `price` decimal(12,2) NOT NULL,
  `quantity` int(11) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `status` enum('placed','confirmed','shipped','delivered','cancelled','returned') DEFAULT 'placed',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `seller_id`, `name`, `image`, `price`, `quantity`, `subtotal`, `status`, `created_at`) VALUES
(1, 1, 2, 1, 'Apple iPhone 15 Pro Max 256GB Natural Titanium', 'https://images.unsplash.com/photo-1695048133142-1a20484bce71?w=600', 134900.00, 1, 134900.00, 'placed', '2026-06-14 12:11:52'),
(2, 1, 7, 1, 'Apple MacBook Air M2 13-inch 8GB 256GB Midnight', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600', 99900.00, 1, 99900.00, 'placed', '2026-06-14 12:11:52'),
(3, 2, 9, 4, 'The Psychology of Money by Morgan Housel (Paperback)', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', 399.00, 1, 399.00, 'placed', '2026-06-21 10:04:03'),
(4, 2, 15, 4, 'Atomic Habits by James Clear (Paperback)', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', 449.00, 1, 449.00, 'placed', '2026-06-21 10:04:03'),
(5, 2, 19, 1, 'cello fingergrip pen', 'product_1e8621c3-9915-4762-83ea-c4f756759a52.png', 25.00, 2, 50.00, 'placed', '2026-06-21 10:04:03');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(10) UNSIGNED NOT NULL,
  `seller_id` int(10) UNSIGNED NOT NULL,
  `category_id` int(10) UNSIGNED NOT NULL,
  `name` varchar(300) NOT NULL,
  `slug` varchar(350) NOT NULL,
  `description` text DEFAULT NULL,
  `brand` varchar(100) DEFAULT NULL,
  `sku` varchar(100) DEFAULT NULL COMMENT 'Seller stock-keeping unit',
  `price` decimal(12,2) NOT NULL COMMENT 'Current selling price',
  `original_price` decimal(12,2) NOT NULL COMMENT 'MRP / crossed-out price',
  `cost_price` decimal(12,2) DEFAULT NULL COMMENT 'Seller cost (hidden from buyers)',
  `stock` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `stock_reserved` int(10) UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Units held in active carts/orders',
  `weight_kg` decimal(6,3) DEFAULT NULL,
  `tags` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT '["wireless","audio","premium"]' CHECK (json_valid(`tags`)),
  `attributes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT '{"color":"black","size":"L"}' CHECK (json_valid(`attributes`)),
  `rating_avg` decimal(3,2) NOT NULL DEFAULT 0.00,
  `rating_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `total_sold` int(10) UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Lifetime units sold',
  `total_views` int(10) UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Denormalised view count',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Product catalogue with stock, pricing, and analytics';

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `seller_id`, `category_id`, `name`, `slug`, `description`, `brand`, `sku`, `price`, `original_price`, `cost_price`, `stock`, `stock_reserved`, `weight_kg`, `tags`, `attributes`, `rating_avg`, `rating_count`, `total_sold`, `total_views`, `is_active`, `is_featured`, `created_at`, `updated_at`) VALUES
(1, 1, 13, 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones', 'sony-wh1000xm5', 'Industry-leading noise cancellation with Dual Noise Sensor technology and LDAC for 30hr battery life.', 'Sony', 'SONY-WH1000XM5', 24999.00, 34999.00, NULL, 142, 0, NULL, '[\"wireless\",\"noise-cancelling\",\"audio\",\"premium\",\"bluetooth\"]', NULL, 4.80, 2341, 892, 15420, 1, 1, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(2, 1, 11, 'Apple iPhone 15 Pro Max 256GB Natural Titanium', 'apple-iphone-15-pro-max-256', 'A17 Pro chip. Titanium design. 48MP Main camera. USB 3 speeds. Up to 29hr video playback.', 'Apple', 'APPL-IP15PM-256', 134900.00, 139900.00, NULL, 57, 0, NULL, '[\"smartphone\",\"apple\",\"5g\",\"titanium\",\"ios\"]', NULL, 4.90, 5821, 413, 28340, 1, 1, '2026-06-14 11:21:20', '2026-06-14 12:11:52'),
(3, 5, 23, 'Nike Air Max 270 React Running Shoes (Black/White)', 'nike-airmax-270-react-bk', 'The Nike Air Max 270 React combines two of Nike\'s greatest innovations into one shoe.', 'Nike', 'NIKE-AM270-BK-42', 8999.00, 12999.00, NULL, 218, 0, NULL, '[\"shoes\",\"running\",\"sports\",\"nike\",\"air-max\"]', NULL, 4.50, 1204, 1089, 8760, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(4, 1, 14, 'Samsung 55\" Crystal 4K Ultra HD Smart TV UA55AU7700', 'samsung-55-4k-ua55au7700', 'Crystal Processor 4K. PurColor. HDR. Alexa Built-in. 3 HDMI, 1 USB.', 'Samsung', 'SAMS-TV55AU7700', 47990.00, 64990.00, NULL, 34, 0, NULL, '[\"tv\",\"4k\",\"smart-tv\",\"samsung\",\"oled\"]', NULL, 4.60, 876, 234, 6540, 1, 1, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(5, 3, 31, 'Instant Pot Duo 7-in-1 Electric Pressure Cooker 6L', 'instant-pot-duo-6l', '7-in-1 functionality: Pressure Cooker, Slow Cooker, Rice Cooker, Steamer, Sauté, Yogurt Maker, Warmer.', 'Instant Pot', 'IPT-DUO-6L', 6499.00, 9999.00, NULL, 267, 0, NULL, '[\"pressure-cooker\",\"kitchen\",\"instant-pot\",\"7-in-1\"]', NULL, 4.60, 3421, 1456, 9870, 1, 1, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(6, 2, 21, 'Levi\'s Men\'s 511 Slim Fit Jeans (Dark Stonewash)', 'levis-511-slim-dark-stonewash', 'The 511 slim fit sits below the waist and is slim through the thigh and leg opening.', 'Levi\'s', 'LEVIS-511-DSW-32', 3499.00, 4999.00, NULL, 523, 0, NULL, '[\"jeans\",\"denim\",\"slim-fit\",\"levis\",\"fashion\"]', NULL, 4.40, 2109, 2341, 7650, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(7, 1, 12, 'Apple MacBook Air M2 13-inch 8GB 256GB Midnight', 'apple-macbook-air-m2-midnight', 'Supercharged by the next-generation M2 chip. With MagSafe charging, fanless design, 18hr battery.', 'Apple', 'APPL-MBA-M2-256', 99900.00, 114900.00, NULL, 44, 0, NULL, '[\"laptop\",\"apple\",\"m2\",\"macbook\",\"macos\"]', NULL, 4.90, 4201, 290, 19870, 1, 1, '2026-06-14 11:21:20', '2026-06-14 12:11:52'),
(8, 1, 33, 'Dyson V15 Detect Absolute Cordless Vacuum Cleaner', 'dyson-v15-detect-absolute', 'Laser Detect technology reveals invisible dust. Piezo sensor counts and sizes particles.', 'Dyson', 'DYSN-V15-DETECT', 52900.00, 64900.00, NULL, 19, 0, NULL, '[\"vacuum\",\"cordless\",\"dyson\",\"cleaning\",\"home\"]', NULL, 4.70, 987, 167, 4320, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(9, 4, 4, 'The Psychology of Money by Morgan Housel (Paperback)', 'psychology-of-money-housel', 'Timeless lessons on wealth, greed, and happiness by one of Wall Street Journal\'s best columnists.', 'Jaico Publishing', 'BOOK-PSYMNY-PB', 399.00, 599.00, NULL, 1839, 0, NULL, '[\"book\",\"finance\",\"self-help\",\"bestseller\",\"money\"]', NULL, 4.80, 8932, 7822, 24560, 1, 1, '2026-06-14 11:21:20', '2026-06-21 10:04:03'),
(10, 2, 22, 'Maybelline New York Fit Me Foundation SPF 18 (220 Natural Beige)', 'maybelline-fitme-foundation-220', 'Natural finish. Pore-minimising. Dermatologist tested. SPF 18. Available in 16 shades.', 'Maybelline', 'MAYB-FITME-220', 449.00, 699.00, NULL, 892, 0, NULL, '[\"foundation\",\"makeup\",\"beauty\",\"maybelline\",\"spf\"]', NULL, 4.30, 5431, 4567, 11230, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(11, 1, 13, 'Bose QuietComfort 45 Bluetooth Wireless Headphones', 'bose-quietcomfort-45', 'High-fidelity audio. TriPort acoustic architecture. 24-hr battery. Comfortable fit.', 'Bose', 'BOSE-QC45-BLK', 26900.00, 31900.00, NULL, 67, 0, NULL, '[\"wireless\",\"noise-cancelling\",\"audio\",\"bose\",\"bluetooth\"]', NULL, 4.70, 1876, 543, 8940, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(12, 5, 5, 'Boldfit Pro Resistance Bands Set (5 Bands + Carry Bag)', 'boldfit-resistance-bands-set', 'Set of 5 loop bands with varying resistance levels. Ideal for yoga, pilates, home workouts.', 'Boldfit', 'BLDF-RESBAND-SET', 699.00, 1299.00, NULL, 1243, 0, NULL, '[\"resistance-bands\",\"fitness\",\"workout\",\"yoga\",\"gym\"]', NULL, 4.40, 2187, 3456, 6780, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(13, 3, 31, 'Philips HD4938 1500W Induction Cooktop', 'philips-hd4938-induction', '1500W rapid induction heating. Keep-warm function. Auto-off safety. Compatible with all induction-safe cookware.', 'Philips', 'PHIL-HD4938', 2499.00, 3499.00, NULL, 456, 0, NULL, '[\"induction\",\"kitchen\",\"philips\",\"cooktop\",\"appliance\"]', NULL, 4.50, 1654, 1876, 7890, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(14, 2, 23, 'Puma Men\'s Softride Running Shoes (Black-Silver)', 'puma-softride-men-black-silver', 'Softride foam cushioning. Breathable mesh upper. Lightweight EVA outsole. Ideal for daily running.', 'Puma', 'PUMA-SFTRD-BK-41', 3999.00, 5999.00, NULL, 389, 0, NULL, '[\"shoes\",\"running\",\"puma\",\"sports\",\"men\"]', NULL, 4.30, 987, 876, 4560, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(15, 4, 4, 'Atomic Habits by James Clear (Paperback)', 'atomic-habits-james-clear', 'Tiny Changes, Remarkable Results. #1 New York Times bestseller. Transform your habits.', 'Random House', 'BOOK-ATOMHAB-PB', 449.00, 650.00, NULL, 2340, 0, NULL, '[\"book\",\"self-help\",\"habits\",\"bestseller\",\"productivity\"]', NULL, 4.90, 12453, 10235, 32100, 1, 1, '2026-06-14 11:21:20', '2026-06-21 10:04:03'),
(16, 1, 11, 'Samsung Galaxy S24 Ultra 256GB Titanium Black', 'samsung-galaxy-s24-ultra-256', 'Galaxy AI. 200MP ProVisual Engine. Titanium frame. S Pen included. 5000mAh battery.', 'Samsung', 'SAMS-S24U-256-BLK', 124999.00, 129999.00, NULL, 73, 0, NULL, '[\"smartphone\",\"samsung\",\"5g\",\"s-pen\",\"galaxy\"]', NULL, 4.80, 3241, 356, 16780, 1, 1, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(17, 3, 31, 'Prestige Iris 750W Mixer Grinder 3 Jars', 'prestige-iris-750w-mixer', '750W motor. 3 jars (1.5L liquidising, 1L dry grinding, 0.4L chutney). SS blades. 5-yr motor warranty.', 'Prestige', 'PRST-IRIS-750W', 2299.00, 3299.00, NULL, 678, 0, NULL, '[\"mixer\",\"grinder\",\"kitchen\",\"prestige\",\"appliance\"]', NULL, 4.40, 3456, 4321, 12340, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(18, 5, 5, 'Decathlon Kiprun KS900 Light Running Shoes', 'decathlon-kiprun-ks900-light', 'Lightweight (220g). Energy-return Foam. Breathable mesh. Designed for road running.', 'Decathlon', 'DCAT-KIPRUN-KS900', 4999.00, 6499.00, NULL, 234, 0, NULL, '[\"shoes\",\"running\",\"decathlon\",\"lightweight\",\"road-running\"]', NULL, 4.50, 1234, 987, 5670, 1, 0, '2026-06-14 11:21:20', '2026-06-14 11:21:20'),
(19, 1, 4, 'cello fingergrip pen', 'cello-fingergrip-pen', 'finger grip pen', 'cello', NULL, 25.00, 45.00, NULL, 198, 0, NULL, '[\"pen\"]', NULL, 0.00, 0, 2, 0, 1, 0, '2026-06-21 09:57:25', '2026-06-21 10:04:03');

-- --------------------------------------------------------

--
-- Table structure for table `product_images`
--

CREATE TABLE `product_images` (
  `id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `url` varchar(500) NOT NULL,
  `alt_text` varchar(200) DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `sort_order` tinyint(4) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='One-to-many product images';

--
-- Dumping data for table `product_images`
--

INSERT INTO `product_images` (`id`, `product_id`, `url`, `alt_text`, `is_primary`, `sort_order`, `created_at`) VALUES
(1, 1, 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(2, 1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', NULL, 0, 1, '2026-06-14 11:21:20'),
(3, 2, 'https://images.unsplash.com/photo-1695048133142-1a20484bce71?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(4, 3, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(5, 4, 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(6, 5, 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(7, 6, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(8, 7, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(9, 8, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(10, 9, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(11, 10, 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(12, 11, 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(13, 12, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(14, 15, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(15, 16, 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600', NULL, 1, 0, '2026-06-14 11:21:20'),
(16, 1, 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(17, 1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', NULL, 0, 1, '2026-06-18 21:47:47'),
(18, 2, 'https://images.unsplash.com/photo-1695048133142-1a20484bce71?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(19, 3, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(20, 4, 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(21, 5, 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(22, 6, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(23, 7, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(24, 8, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(25, 9, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(26, 10, 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(27, 11, 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(28, 12, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(29, 15, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(30, 16, 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600', NULL, 1, 0, '2026-06-18 21:47:47'),
(31, 19, 'product_1e8621c3-9915-4762-83ea-c4f756759a52.png', NULL, 1, 0, '2026-06-21 09:57:25');

-- --------------------------------------------------------

--
-- Table structure for table `product_pairs`
--

CREATE TABLE `product_pairs` (
  `product_a_id` int(10) UNSIGNED NOT NULL,
  `product_b_id` int(10) UNSIGNED NOT NULL,
  `co_purchase_cnt` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_pairs`
--

INSERT INTO `product_pairs` (`product_a_id`, `product_b_id`, `co_purchase_cnt`) VALUES
(2, 7, 1),
(9, 15, 1),
(9, 19, 1),
(15, 19, 1);

-- --------------------------------------------------------

--
-- Table structure for table `product_views`
--

CREATE TABLE `product_views` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL COMMENT 'NULL = anonymous session',
  `product_id` int(10) UNSIGNED NOT NULL,
  `session_id` varchar(100) DEFAULT NULL,
  `source` enum('search','category','recommendation','direct','social','email','ads') DEFAULT 'direct' COMMENT 'Traffic source',
  `duration_s` smallint(5) UNSIGNED DEFAULT NULL COMMENT 'Seconds spent on product page',
  `device` enum('desktop','mobile','tablet') DEFAULT 'desktop',
  `viewed_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Granular product view events for recommendation engine';

-- --------------------------------------------------------

--
-- Table structure for table `recently_viewed`
--

CREATE TABLE `recently_viewed` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `view_count` smallint(5) UNSIGNED NOT NULL DEFAULT 1 COMMENT 'How many times user viewed this product',
  `last_viewed` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Deduplicated recently-viewed list per user (max 50 rows/user kept via application)';

--
-- Dumping data for table `recently_viewed`
--

INSERT INTO `recently_viewed` (`id`, `user_id`, `product_id`, `view_count`, `last_viewed`) VALUES
(1, 1, 4, 2, '2024-05-27 10:00:00'),
(2, 1, 2, 1, '2024-05-27 09:25:00'),
(3, 1, 7, 3, '2024-05-27 09:18:00'),
(4, 1, 1, 5, '2024-05-27 09:10:00'),
(5, 2, 11, 1, '2024-05-26 14:20:00'),
(6, 2, 1, 2, '2024-05-26 14:12:00'),
(7, 2, 7, 4, '2024-05-26 14:05:00'),
(8, 3, 2, 1, '2024-05-25 18:45:00'),
(9, 3, 16, 2, '2024-05-25 18:30:00'),
(10, 4, 17, 1, '2024-05-24 11:22:00'),
(11, 4, 13, 1, '2024-05-24 11:15:00'),
(12, 4, 5, 3, '2024-05-24 11:00:00'),
(13, 5, 9, 1, '2024-05-23 20:22:00'),
(14, 5, 15, 2, '2024-05-23 20:10:00'),
(15, 6, 3, 1, '2024-05-22 08:42:00'),
(16, 6, 12, 1, '2024-05-22 08:30:00'),
(17, 7, 3, 1, '2024-05-21 17:12:00'),
(18, 7, 18, 1, '2024-05-21 17:00:00'),
(19, 8, 1, 1, '2024-05-20 09:42:00'),
(20, 8, 11, 1, '2024-05-20 09:30:00');

-- --------------------------------------------------------

--
-- Table structure for table `recommendations`
--

CREATE TABLE `recommendations` (
  `id` int(10) UNSIGNED NOT NULL,
  `source_product_id` int(10) UNSIGNED NOT NULL COMMENT 'The product being viewed / anchor',
  `recommended_product_id` int(10) UNSIGNED NOT NULL COMMENT 'The suggested product',
  `rec_type` enum('similar','frequently_bought','personalized','trending','new_arrival','cross_sell','up_sell') NOT NULL,
  `score` decimal(8,4) NOT NULL DEFAULT 0.0000 COMMENT 'Similarity / relevance score (0–1)',
  `algorithm` varchar(50) DEFAULT 'co_purchase' COMMENT 'e.g. co_purchase, content_based, cf',
  `co_purchase_cnt` int(10) UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Times both products bought together',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `generated_at` datetime NOT NULL DEFAULT current_timestamp(),
  `expires_at` datetime DEFAULT NULL COMMENT 'NULL = never expires'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Pre-computed product recommendation pairs for all algorithm types';

--
-- Dumping data for table `recommendations`
--

INSERT INTO `recommendations` (`id`, `source_product_id`, `recommended_product_id`, `rec_type`, `score`, `algorithm`, `co_purchase_cnt`, `is_active`, `generated_at`, `expires_at`) VALUES
(1, 1, 11, 'similar', 0.9200, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(2, 1, 9, 'frequently_bought', 0.8800, 'co_purchase', 42, 1, '2026-06-14 11:21:20', NULL),
(3, 1, 15, 'frequently_bought', 0.6500, 'co_purchase', 18, 1, '2026-06-14 11:21:20', NULL),
(4, 1, 7, 'cross_sell', 0.7200, 'collaborative', 0, 1, '2026-06-14 11:21:20', NULL),
(5, 2, 16, 'similar', 0.9500, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(6, 2, 7, 'frequently_bought', 0.8200, 'co_purchase', 35, 1, '2026-06-14 11:21:20', NULL),
(7, 2, 1, 'frequently_bought', 0.7800, 'co_purchase', 28, 1, '2026-06-14 11:21:20', NULL),
(8, 2, 11, 'similar', 0.7400, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(9, 7, 2, 'similar', 0.8800, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(10, 7, 16, 'similar', 0.8000, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(11, 7, 1, 'frequently_bought', 0.8500, 'co_purchase', 51, 1, '2026-06-14 11:21:20', NULL),
(12, 7, 9, 'frequently_bought', 0.7000, 'co_purchase', 23, 1, '2026-06-14 11:21:20', NULL),
(13, 5, 13, 'similar', 0.8700, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(14, 5, 17, 'similar', 0.8200, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(15, 5, 13, 'frequently_bought', 0.9100, 'co_purchase', 67, 1, '2026-06-14 11:21:20', NULL),
(16, 5, 17, 'frequently_bought', 0.7800, 'co_purchase', 34, 1, '2026-06-14 11:21:20', NULL),
(17, 3, 14, 'similar', 0.8900, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(18, 3, 18, 'similar', 0.8600, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(19, 3, 12, 'frequently_bought', 0.7200, 'co_purchase', 29, 1, '2026-06-14 11:21:20', NULL),
(20, 9, 15, 'similar', 0.9400, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(21, 9, 15, 'frequently_bought', 0.9200, 'co_purchase', 89, 1, '2026-06-14 11:21:20', NULL),
(22, 15, 9, 'similar', 0.9400, 'content_based', 0, 1, '2026-06-14 11:21:20', NULL),
(23, 15, 9, 'frequently_bought', 0.9200, 'co_purchase', 89, 1, '2026-06-14 11:21:20', NULL),
(24, 4, 16, 'cross_sell', 0.6800, 'collaborative', 0, 1, '2026-06-14 11:21:20', NULL),
(25, 4, 7, 'frequently_bought', 0.5900, 'co_purchase', 12, 1, '2026-06-14 11:21:20', NULL),
(26, 1, 7, 'personalized', 0.8100, 'collaborative', 0, 1, '2026-06-14 11:21:20', NULL),
(27, 7, 2, 'personalized', 0.8700, 'collaborative', 0, 1, '2026-06-14 11:21:20', NULL),
(28, 9, 15, 'personalized', 0.9100, 'collaborative', 0, 1, '2026-06-14 11:21:20', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `order_id` int(10) UNSIGNED DEFAULT NULL,
  `rating` tinyint(3) UNSIGNED NOT NULL COMMENT '1–5',
  `title` varchar(200) DEFAULT NULL,
  `body` text DEFAULT NULL,
  `images` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`images`)),
  `is_verified` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 = verified purchase',
  `helpful_cnt` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `product_id`, `user_id`, `order_id`, `rating`, `title`, `body`, `images`, `is_verified`, `helpful_cnt`, `created_at`) VALUES
(1, 1, 1, 1, 5, 'Best headphones I\'ve ever owned!', 'Incredible noise cancellation. Perfect for WFH and travel. Battery easily lasts 30 hours. Worth every rupee.', NULL, 1, 42, '2026-06-14 11:21:21'),
(2, 9, 1, 6, 5, 'Changed how I think about money', 'Clear, engaging, and practical. Morgan Housel breaks down complex finance concepts beautifully.', NULL, 1, 89, '2026-06-14 11:21:21'),
(3, 7, 2, 2, 5, 'Blazing fast and silent as a whisper', 'M2 chip is a beast. No fan noise. Display is gorgeous. Best laptop for the price in India.', NULL, 1, 67, '2026-06-14 11:21:21'),
(4, 3, 3, 3, 4, 'Great shoes, runs a bit large', 'Very comfortable cushioning. The React foam absorbs impact well. Order half a size down.', NULL, 1, 23, '2026-06-14 11:21:21'),
(5, 4, 4, 4, 5, 'Stunning picture quality', 'Crystal processor makes a huge difference. Blacks are deep, colours vivid. Alexa integration works flawlessly.', NULL, 1, 38, '2026-06-14 11:21:21'),
(6, 2, 6, 7, 5, 'Worth the premium price', 'The A17 Pro chip is incredibly fast. Camera system is unbeatable. Build quality is top notch.', NULL, 1, 112, '2026-06-14 11:21:21'),
(7, 15, 5, NULL, 5, 'Best book for building habits', 'James Clear makes habit formation science understandable. Changed my morning routine completely.', NULL, 0, 156, '2026-06-14 11:21:21');

-- --------------------------------------------------------

--
-- Table structure for table `sellers`
--

CREATE TABLE `sellers` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `store_name` varchar(200) NOT NULL,
  `store_slug` varchar(220) NOT NULL,
  `store_logo` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `gst_number` varchar(20) DEFAULT NULL,
  `pan_number` varchar(10) DEFAULT NULL,
  `bank_account` varchar(30) DEFAULT NULL,
  `bank_ifsc` varchar(15) DEFAULT NULL,
  `rating_avg` decimal(3,2) NOT NULL DEFAULT 0.00,
  `rating_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `total_revenue` decimal(14,2) NOT NULL DEFAULT 0.00 COMMENT 'Denormalised lifetime revenue',
  `is_verified` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_expires` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Merchant / seller accounts';

--
-- Dumping data for table `sellers`
--

INSERT INTO `sellers` (`id`, `name`, `email`, `phone`, `password_hash`, `store_name`, `store_slug`, `store_logo`, `description`, `gst_number`, `pan_number`, `bank_account`, `bank_ifsc`, `rating_avg`, `rating_count`, `total_revenue`, `is_verified`, `is_active`, `reset_token`, `reset_expires`, `last_login_at`, `created_at`, `updated_at`) VALUES
(1, 'nikhil', 'nikhilSankhyan@gmail.com', '9811122233', '$2b$12$tWAC6p82oO2fBtF0WEFnseBu3mm7IR574LDrckcoXfwLgo28OTcF.', 'SankhyangernalStore', 'techstore-india', NULL, 'Premium electronics and gadgets at best prices', '27AADCB2230M1ZP', NULL, NULL, NULL, 4.70, 1842, 4150000.00, 1, 1, NULL, NULL, NULL, '2024-01-05 10:00:00', '2026-06-21 09:53:39'),
(2, 'Sunita Fashion', 'sunita@stylebazaar.com', '9822233344', '$2b$12$yybvH3LhKexrExhHVFI3mOmIbnGl4aCvHH7Vlop07z3SdrknD99BW', 'Style Bazaar', 'style-bazaar', NULL, 'Trendy Indian and western wear for all', '07AAECF4341B1ZT', NULL, NULL, NULL, 4.30, 956, 890000.00, 1, 1, NULL, NULL, NULL, '2024-01-10 11:00:00', '2026-06-21 16:31:27'),
(3, 'Kitchen King', 'info@kitchenking.com', '9833344455', '$2b$12$J/DKmPv1wMIsKYuu6uYwLO0deCJ9OgoPaC5VHfaN/McwUPN6KMe7K', 'Kitchen King', 'kitchen-king', NULL, 'Everything for your modern kitchen', '29AAHCK1234M1ZK', NULL, NULL, NULL, 4.50, 621, 620000.00, 1, 1, NULL, NULL, NULL, '2024-01-20 09:00:00', '2026-06-21 16:31:27'),
(4, 'BookWorld', 'books@bookworld.in', '9844455566', '$2b$12$FhQjsCCeCkeUmzlVkDn9je2LML25jZ.MSNmy//8MPDXWxKzio.MC6', 'Book World', 'book-world', NULL, 'Your one-stop shop for books of all genres', '06AABCB3456M1ZB', NULL, NULL, NULL, 4.60, 432, 85000.00, 1, 1, NULL, NULL, NULL, '2024-02-01 08:00:00', '2026-06-21 16:31:27'),
(5, 'SportZone', 'info@sportzone.com', '9855566677', '$2b$12$vOSoIF.ZCCrhf/7n0/CjO.RbSZaTyqBv4ydSSGSMxuIrFGJ46U7iq', 'Sport Zone', 'sport-zone', NULL, 'Sports gear and fitness equipment', '24AADCS5678M1ZS', NULL, NULL, NULL, 4.40, 287, 245000.00, 0, 1, NULL, NULL, NULL, '2024-02-15 10:00:00', '2026-06-21 16:31:27');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `avatar` varchar(500) DEFAULT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `email_verified` tinyint(1) NOT NULL DEFAULT 0,
  `reset_token` varchar(255) DEFAULT NULL COMMENT 'SHA-256 hashed password reset token',
  `reset_expires` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Buyer / admin accounts';

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password_hash`, `avatar`, `role`, `is_active`, `email_verified`, `reset_token`, `reset_expires`, `last_login_at`, `created_at`, `updated_at`) VALUES
(1, 'Ravi Kumar', 'ravi.kumar@gmail.com', '9876543210', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-28 10:30:00', '2024-01-15 09:00:00', '2026-06-14 11:21:20'),
(2, 'Priya Sharma', 'priya.sharma@yahoo.com', '9845123456', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-27 14:22:00', '2024-01-20 11:15:00', '2026-06-14 11:21:20'),
(3, 'Amit Singh', 'amit.singh@hotmail.com', '9901234567', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-26 18:05:00', '2024-02-01 08:30:00', '2026-06-14 11:21:20'),
(4, 'Sneha Gupta', 'sneha.gupta@gmail.com', '9934567890', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-25 09:15:00', '2024-02-10 13:45:00', '2026-06-14 11:21:20'),
(5, 'Vikram Nair', 'vikram.nair@gmail.com', '9867890123', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-24 21:00:00', '2024-02-15 16:20:00', '2026-06-14 11:21:20'),
(6, 'Ananya Reddy', 'ananya.reddy@gmail.com', '9890123456', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-23 11:30:00', '2024-03-01 10:00:00', '2026-06-14 11:21:20'),
(7, 'Rahul Mehta', 'rahul.mehta@outlook.com', '9812345678', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-22 08:45:00', '2024-03-10 14:30:00', '2026-06-14 11:21:20'),
(8, 'Kavya Krishnan', 'kavya.k@gmail.com', '9756789012', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-21 16:20:00', '2024-03-20 09:15:00', '2026-06-14 11:21:20'),
(9, 'Deepak Joshi', 'deepak.joshi@gmail.com', '9823456789', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 0, NULL, NULL, '2024-05-20 12:10:00', '2024-04-01 11:00:00', '2026-06-14 11:21:20'),
(10, 'Meera Iyer', 'meera.iyer@gmail.com', '9834567890', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-19 19:30:00', '2024-04-10 15:45:00', '2026-06-14 11:21:20'),
(11, 'Arjun Patel', 'arjun.patel@gmail.com', '9878901234', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-18 07:50:00', '2024-04-15 08:30:00', '2026-06-14 11:21:20'),
(12, 'Pooja Verma', 'pooja.verma@gmail.com', '9845678901', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'user', 1, 1, NULL, NULL, '2024-05-17 13:40:00', '2024-04-20 12:00:00', '2026-06-14 11:21:20'),
(99, 'Admin NexMart', 'admin@nexmart.in', '9999999999', '$2b$12$KIX8Np2eDc/GI7nUc5xW8.N7XTf7wXZ9tq1Xz8PwNY7gW0oQQ3JQa', NULL, 'admin', 1, 1, NULL, NULL, '2024-05-28 08:00:00', '2024-01-01 00:00:00', '2026-06-14 11:21:20'),
(100, 'rohoit', 'rohit@test.com', '7876330529', '$2a$12$p6zqEa9HFBGvMK4tslBbVe2WWjYg0TXT1V2gf3JDUxIS2sQNQN3.2', NULL, 'user', 1, 0, NULL, NULL, NULL, '2026-06-14 11:52:19', '2026-06-14 11:52:19'),
(101, 'mohit', 'mohit@test.com', '7417417418', '$2a$12$sJ8slFEUyf33jFsGly6HPu73h0L33uA288k8.bJxbTo3FI/SWcqwW', NULL, 'user', 1, 0, NULL, NULL, NULL, '2026-06-18 21:59:59', '2026-06-18 21:59:59'),
(102, 'Nikhil Sankhyan', 'sankhyannikhil0@gmail.com', '8894425304', '$2a$12$gtVGrOZRc.uV.bGOubZZfu1Xs4B0vnimMDWmXIYH3Z..wh0LRRejK', NULL, 'user', 1, 0, NULL, NULL, NULL, '2026-06-21 10:02:55', '2026-06-21 10:02:55');

-- --------------------------------------------------------

--
-- Table structure for table `wishlist`
--

CREATE TABLE `wishlist` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `added_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wishlist`
--

INSERT INTO `wishlist` (`id`, `user_id`, `product_id`, `added_at`) VALUES
(1, 1, 16, '2026-06-14 11:21:21'),
(2, 1, 11, '2026-06-14 11:21:21'),
(3, 2, 4, '2026-06-14 11:21:21'),
(4, 2, 1, '2026-06-14 11:21:21'),
(5, 3, 15, '2026-06-14 11:21:21'),
(6, 4, 7, '2026-06-14 11:21:21'),
(7, 5, 2, '2026-06-14 11:21:21'),
(8, 6, 3, '2026-06-14 11:21:21'),
(9, 7, 9, '2026-06-14 11:21:21'),
(10, 8, 7, '2026-06-14 11:21:21');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `addresses`
--
ALTER TABLE `addresses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_addr_user` (`user_id`,`is_default`);

--
-- Indexes for table `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cart_user_product` (`user_id`,`product_id`),
  ADD KEY `idx_cart_user` (`user_id`),
  ADD KEY `idx_cart_product` (`product_id`),
  ADD KEY `idx_cart_added` (`added_at`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_categories_slug` (`slug`),
  ADD KEY `idx_categories_parent` (`parent_id`),
  ADD KEY `idx_categories_active` (`is_active`,`sort_order`);

--
-- Indexes for table `interactions`
--
ALTER TABLE `interactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_int_user` (`user_id`,`created_at`),
  ADD KEY `idx_int_product` (`product_id`,`action`),
  ADD KEY `idx_int_session` (`session_id`),
  ADD KEY `idx_int_action` (`action`,`created_at`),
  ADD KEY `idx_int_rec_type` (`rec_type`,`action`),
  ADD KEY `idx_int_order` (`order_id`),
  ADD KEY `idx_int_date` (`created_at`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_number` (`order_number`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_address_id` (`address_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_products_slug` (`slug`),
  ADD UNIQUE KEY `uq_products_sku_seller` (`seller_id`,`sku`),
  ADD KEY `idx_products_seller` (`seller_id`),
  ADD KEY `idx_products_category` (`category_id`),
  ADD KEY `idx_products_brand` (`brand`),
  ADD KEY `idx_products_price` (`price`),
  ADD KEY `idx_products_stock` (`stock`),
  ADD KEY `idx_products_active` (`is_active`,`is_featured`),
  ADD KEY `idx_products_rating` (`rating_avg`),
  ADD KEY `idx_products_sold` (`total_sold`);
ALTER TABLE `products` ADD FULLTEXT KEY `ft_products_search` (`name`,`brand`,`description`) COMMENT 'Full-text search';

--
-- Indexes for table `product_images`
--
ALTER TABLE `product_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pimages_product` (`product_id`,`is_primary`);

--
-- Indexes for table `product_pairs`
--
ALTER TABLE `product_pairs`
  ADD PRIMARY KEY (`product_a_id`,`product_b_id`);

--
-- Indexes for table `product_views`
--
ALTER TABLE `product_views`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pv_user` (`user_id`,`viewed_at`),
  ADD KEY `idx_pv_product` (`product_id`,`viewed_at`),
  ADD KEY `idx_pv_session` (`session_id`),
  ADD KEY `idx_pv_date` (`viewed_at`);

--
-- Indexes for table `recently_viewed`
--
ALTER TABLE `recently_viewed`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_rv_user_product` (`user_id`,`product_id`),
  ADD KEY `idx_rv_user_time` (`user_id`,`last_viewed`),
  ADD KEY `fk_rv_product` (`product_id`);

--
-- Indexes for table `recommendations`
--
ALTER TABLE `recommendations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_rec_pair_type` (`source_product_id`,`recommended_product_id`,`rec_type`),
  ADD KEY `idx_rec_source` (`source_product_id`,`rec_type`,`score`),
  ADD KEY `idx_rec_type_score` (`rec_type`,`score`),
  ADD KEY `idx_rec_active` (`is_active`,`expires_at`),
  ADD KEY `fk_rec_target` (`recommended_product_id`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_review_user_product` (`product_id`,`user_id`),
  ADD KEY `idx_review_product` (`product_id`,`rating`),
  ADD KEY `idx_review_user` (`user_id`);

--
-- Indexes for table `sellers`
--
ALTER TABLE `sellers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_sellers_email` (`email`),
  ADD UNIQUE KEY `uq_sellers_slug` (`store_slug`),
  ADD KEY `idx_sellers_active` (`is_active`,`is_verified`),
  ADD KEY `idx_sellers_rating` (`rating_avg`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_email` (`email`),
  ADD KEY `idx_users_phone` (`phone`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_active` (`is_active`),
  ADD KEY `idx_users_reset` (`reset_token`);

--
-- Indexes for table `wishlist`
--
ALTER TABLE `wishlist`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_wishlist_user_product` (`user_id`,`product_id`),
  ADD KEY `idx_wish_user` (`user_id`),
  ADD KEY `fk_wish_product` (`product_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `addresses`
--
ALTER TABLE `addresses`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `cart`
--
ALTER TABLE `cart`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `interactions`
--
ALTER TABLE `interactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `product_images`
--
ALTER TABLE `product_images`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `product_views`
--
ALTER TABLE `product_views`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `recently_viewed`
--
ALTER TABLE `recently_viewed`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `recommendations`
--
ALTER TABLE `recommendations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sellers`
--
ALTER TABLE `sellers`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=103;

--
-- AUTO_INCREMENT for table `wishlist`
--
ALTER TABLE `wishlist`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `addresses`
--
ALTER TABLE `addresses`
  ADD CONSTRAINT `fk_addr_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `cart`
--
ALTER TABLE `cart`
  ADD CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `categories`
--
ALTER TABLE `categories`
  ADD CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `interactions`
--
ALTER TABLE `interactions`
  ADD CONSTRAINT `fk_int_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_int_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_int_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_products_seller` FOREIGN KEY (`seller_id`) REFERENCES `sellers` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `fk_pimages_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `product_views`
--
ALTER TABLE `product_views`
  ADD CONSTRAINT `fk_pv_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pv_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `recently_viewed`
--
ALTER TABLE `recently_viewed`
  ADD CONSTRAINT `fk_rv_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rv_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `recommendations`
--
ALTER TABLE `recommendations`
  ADD CONSTRAINT `fk_rec_source` FOREIGN KEY (`source_product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rec_target` FOREIGN KEY (`recommended_product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `fk_review_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_review_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `wishlist`
--
ALTER TABLE `wishlist`
  ADD CONSTRAINT `fk_wish_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_wish_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
