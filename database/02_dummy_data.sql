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
