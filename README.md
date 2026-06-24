# 🛒 NexMart — Ecommerce Recommendation System

A complete full-stack ecommerce platform with AI-powered product recommendations.

**Built with:** React · Node.js · MySQL · Python Flask · scikit-learn

---

## 📁 Complete Folder Structure

```
nexmart/
│
├── 📄 package.json              → Root scripts (run all services together)
├── 📄 README.md                 → This file
│
├── 🌐 frontend/                 → React + Vite (Port 5173)
│   ├── src/
│   │   ├── api/                 → HTTP service layer (Axios)
│   │   │   ├── client.js        → Axios base client + JWT interceptors
│   │   │   ├── auth.js          → User & seller auth API calls
│   │   │   ├── products.js      → Products, cart, orders API calls
│   │   │   ├── recommendations.js → ML recommendation API calls
│   │   │   ├── analytics.js     → Seller dashboard analytics calls
│   │   │   └── index.js         → Central export point
│   │   ├── context/
│   │   │   ├── AuthContext.jsx  → Login state (user + seller)
│   │   │   └── CartContext.jsx  → Cart state (synced with backend)
│   │   ├── hooks/
│   │   │   └── useApi.js        → useProducts, useProduct, useRecommend, useSellerDashboard
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── RouteGuards.jsx → ProtectedRoute, SellerRoute guards
│   │   │   │   └── Skeleton.jsx    → Loading skeleton components
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx   → Top navbar with search + cart
│   │   │   │   └── Footer.jsx   → Site footer
│   │   │   ├── product/
│   │   │   │   ├── ProductCard.jsx → Product card with add-to-cart
│   │   │   │   └── ProductRow.jsx  → Horizontal product section
│   │   │   └── seller/
│   │   │       └── SellerLayout.jsx → Sidebar layout for seller pages
│   │   ├── pages/
│   │   │   ├── buyer/
│   │   │   │   ├── Home.jsx          → Homepage with recommendations
│   │   │   │   ├── ProductListing.jsx→ Search + filter + sort
│   │   │   │   ├── ProductDetail.jsx → Product page + ML recs
│   │   │   │   ├── Cart.jsx          → Shopping cart
│   │   │   │   ├── Checkout.jsx      → 3-step COD checkout
│   │   │   │   ├── Orders.jsx        → Order history
│   │   │   │   ├── Profile.jsx       → User profile tabs
│   │   │   │   ├── Login.jsx         → Login with validation
│   │   │   │   ├── Register.jsx      → Registration form
│   │   │   │   └── ForgotPassword.jsx→ Password reset flow
│   │   │   └── seller/
│   │   │       ├── SellerLogin.jsx   → Seller login page
│   │   │       ├── SellerDashboard.jsx → KPIs + charts
│   │   │       ├── AddProduct.jsx    → Product form + image upload
│   │   │       ├── ManageProducts.jsx→ Product table + delete
│   │   │       ├── SellerOrders.jsx  → Order management
│   │   │       └── Analytics.jsx     → Revenue + rec charts
│   │   ├── utils/
│   │   │   └── toast.jsx        → Toast notification system
│   │   ├── App.jsx              → All routes + providers
│   │   ├── main.jsx             → Entry point
│   │   └── index.css            → Global styles + utility classes
│   ├── index.html
│   ├── vite.config.js           → Dev proxy to backend
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env                     → VITE_API_BASE_URL etc.
│
├── 🟢 backend/                  → Node.js + Express (Port 5000)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js            → MySQL connection pool
│   │   │   ├── initDb.js        → Create tables + seed data
│   │   │   └── multer.js        → File upload config
│   │   ├── controllers/
│   │   │   ├── authController.js        → User register/login/profile
│   │   │   ├── sellerAuthController.js  → Seller auth
│   │   │   ├── productController.js     → CRUD + image upload
│   │   │   ├── cartController.js        → Cart + wishlist
│   │   │   ├── orderController.js       → COD orders + history
│   │   │   ├── recommendationController.js → Proxy to Flask ML
│   │   │   └── analyticsController.js   → Seller dashboard stats
│   │   ├── middleware/
│   │   │   ├── auth.js          → JWT protect + protectSeller
│   │   │   ├── error.js         → Global error handler
│   │   │   ├── validate.js      → express-validator rules
│   │   │   └── rateLimiter.js   → In-memory rate limiting
│   │   ├── routes/
│   │   │   ├── index.js         → Master router (/api/v1/*)
│   │   │   ├── auth.js          → /auth/* routes
│   │   │   ├── sellerAuth.js    → /seller/auth/* routes
│   │   │   ├── products.js      → /products/* routes
│   │   │   ├── cart.js          → /cart/* routes
│   │   │   ├── orders.js        → /orders/* routes
│   │   │   ├── recommendations.js → /recommendations/* (ML proxy)
│   │   │   └── analytics.js     → /analytics/* routes
│   │   ├── utils/
│   │   │   ├── jwt.js           → Token generation + verification
│   │   │   ├── response.js      → Standard success/error/paginated helpers
│   │   │   ├── email.js         → Nodemailer password reset
│   │   │   ├── helpers.js       → slugify, generateOrderNumber etc.
│   │   │   └── mlService.js     → HTTP proxy to Flask (port 5001)
│   │   ├── app.js               → Express app + middleware + CORS
│   │   └── server.js            → Start server + check MySQL + check ML
│   ├── uploads/
│   │   ├── products/            → Product images stored here
│   │   └── avatars/             → User/seller avatar images
│   ├── package.json
│   └── .env                     → DB creds, JWT secret, ML URL
│
├── 🐍 recommender/              → Python Flask (Port 5001)
│   ├── app.py                   → Flask API server (10 endpoints)
│   ├── models/
│   │   └── recommender.py       → All 5 ML models
│   │       ├── ContentBasedModel      → TF-IDF + cosine similarity
│   │       ├── CoPurchaseModel        → Co-purchase matrix (FBT)
│   │       ├── CollaborativeModel     → User-item matrix (CF)
│   │       ├── RecentlyViewedModel    → Time-sorted view history
│   │       └── HybridRecommender     → CF(60%) + Content(40%)
│   ├── data/
│   │   ├── products.csv         → 50 products with descriptions/tags
│   │   └── interactions.csv     → User view/cart/purchase events
│   ├── utils/
│   │   └── helpers.js           → Metrics (Precision@K, NDCG@K etc.)
│   └── requirements.txt
│
├── 🗄️  database/               → MySQL SQL files
│   ├── 01_schema.sql            → CREATE all 15 tables
│   ├── 02_dummy_data.sql        → INSERT sample data
│   ├── 03_queries.sql           → 40+ analytics queries
│   └── 05_full_export.sql       → Single-file import (use this!)
│
├── 🧪 tests/
│   └── test_all.js              → Full API test suite (45+ tests)
│
└── 📚 docs/
    └── INTEGRATION_GUIDE.md    → Architecture + API flow
```

---

## ⚡ Installation Steps

### Prerequisites
| Software | Version | Check |
|----------|---------|-------|
| Node.js  | 18+     | `node --version` |
| npm      | 9+      | `npm --version` |
| Python   | 3.9+    | `python --version` |
| MySQL    | 8.0+    | `mysql --version` |

### Step 1 — Clone / Extract Project
```bash
# Extract the zip, then enter the folder
cd nexmart
```

### Step 2 — Setup MySQL Database
```bash
# Option A: Import full SQL file (recommended)
mysql -u root -p < database/05_full_export.sql

# Option B: Manual setup
mysql -u root -p
CREATE DATABASE nexmart_db;
exit
mysql -u root -p nexmart_db < database/01_schema.sql
mysql -u root -p nexmart_db < database/02_dummy_data.sql
```

### Step 3 — Configure Environment Variables
```bash
# Backend config — MUST update DB_PASSWORD
cp backend/.env backend/.env.backup
nano backend/.env        # or use any text editor
# Change: DB_PASSWORD=your_actual_mysql_password

# Frontend config — usually no changes needed
# VITE_API_BASE_URL=http://localhost:5000/api/v1  ← already set
```

### Step 4 — Install Dependencies
```bash
# Install all at once
npm install                    # root (concurrently)
cd frontend && npm install     # React dependencies
cd ../backend && npm install   # Node.js dependencies
cd ../recommender && pip install -r requirements.txt  # Python packages
```

---

## 🚀 Run Commands

### Option A: All services at once (recommended)
```bash
# From project root
npm run dev
# Opens:
# → Frontend:   http://localhost:5173
# → Backend:    http://localhost:5000
# → ML Service: http://localhost:5001
```

### Option B: Each service separately (3 terminals)

**Terminal 1 — Frontend**
```bash
cd frontend
npm run dev
# ✅ Ready at http://localhost:5173
```

**Terminal 2 — Backend**
```bash
cd backend
npm run db:init    # First time only — creates tables
npm run dev
# ✅ Ready at http://localhost:5000
```

**Terminal 3 — ML Recommender**
```bash
cd recommender
python app.py
# ✅ Ready at http://localhost:5001
```

### Run Tests
```bash
# Make sure backend + ML are running, then:
node tests/test_all.js
# Expected: 45+ tests passing
```

---

## 🌐 Pages & URLs

| Page | URL | Who Can Access |
|------|-----|---------------|
| Home | http://localhost:5173/ | Everyone |
| Products | http://localhost:5173/products | Everyone |
| Product Detail | http://localhost:5173/product/1 | Everyone |
| Cart | http://localhost:5173/cart | Everyone |
| Login | http://localhost:5173/login | Not logged in |
| Register | http://localhost:5173/register | Not logged in |
| Forgot Password | http://localhost:5173/forgot-password | Everyone |
| Checkout | http://localhost:5173/checkout | 🔒 Logged in users |
| My Orders | http://localhost:5173/orders | 🔒 Logged in users |
| Profile | http://localhost:5173/profile | 🔒 Logged in users |
| Seller Login | http://localhost:5173/seller/login | Not logged in as seller |
| Seller Dashboard | http://localhost:5173/seller/dashboard | 🔐 Sellers only |
| Add Product | http://localhost:5173/seller/add-product | 🔐 Sellers only |
| Manage Products | http://localhost:5173/seller/products | 🔐 Sellers only |
| Seller Orders | http://localhost:5173/seller/orders | 🔐 Sellers only |
| Analytics | http://localhost:5173/seller/analytics | 🔐 Sellers only |

---

## 🎯 Key Features

### 🤖 AI Recommendation System
| Feature | Algorithm | Endpoint |
|---------|-----------|---------|
| Similar Products | TF-IDF + Cosine Similarity | `/recommend/similar/:id` |
| Frequently Bought | Co-purchase Matrix | `/recommend/frequently-bought/:id` |
| Personalized Feed | Hybrid CF + Content | `/recommend/user/:id` |
| Recently Viewed | Time-sorted Index | `/recommend/recently-viewed/:id` |
| Trending Products | Popularity Score | `/recommend/trending` |
| Top Deals | Discount % Sort | `/recommend/deals` |

### 🛒 Ecommerce Features
- **User & Seller authentication** with JWT tokens
- **Product management** with multi-image upload
- **Shopping cart** synced to backend
- **COD Checkout** with 3-step flow
- **Order history** with cancel support
- **Category + price + keyword filters**
- **Real-time stock tracking**

### 📊 Seller Dashboard
- Revenue trend charts (Recharts)
- Top products by sales
- Order status breakdown
- Recommendation CTR/CVR performance
- Stock alerts (low/out-of-stock)

---

## 🔐 Demo Login Credentials

**Buyer:** Register any email + password (min 6 chars) at `/register`

**Seller:** Register any email + password at `/seller/login`
  - Enter email, password, and store name to register
  - Redirected to dashboard on success

---

## 📸 Screenshots Guide

### Screenshot 1 — Homepage
```
URL: http://localhost:5173
What to show:
  ✓ Hero banner with rotating slides
  ✓ Category pills bar
  ✓ "Today's Top Deals" section (from ML API)
  ✓ "Trending Now" section (from ML API)
  ✓ Product cards with Add to Cart buttons
```

### Screenshot 2 — Product Detail
```
URL: http://localhost:5173/product/1
What to show:
  ✓ Product image + name + price
  ✓ Rating stars
  ✓ Add to Cart + Buy Now buttons
  ✓ "Similar Products" section (ML recommendation)
  ✓ "Frequently Bought Together" section (co-purchase)
  ✓ Description / Features / Reviews tabs
```

### Screenshot 3 — Product Search
```
URL: http://localhost:5173/products?search=headphones
What to show:
  ✓ Search results
  ✓ Filter sidebar (categories + price)
  ✓ Sort dropdown
```

### Screenshot 4 — Cart
```
URL: http://localhost:5173/cart
What to show:
  ✓ Product items with quantities
  ✓ +/- quantity controls
  ✓ Price summary (subtotal, delivery, total)
  ✓ "Proceed to Checkout" button
```

### Screenshot 5 — Checkout (COD)
```
URL: http://localhost:5173/checkout (must be logged in + have items)
What to show:
  ✓ Step 1: Address form
  ✓ Step 2: Review order
  ✓ Step 3: Confirm + Place Order
  ✓ Success screen with order number
```

### Screenshot 6 — Seller Dashboard
```
URL: http://localhost:5173/seller/dashboard
What to show:
  ✓ KPI cards (Revenue, Orders, Products, Customers)
  ✓ Revenue trend line chart
  ✓ Top products bar chart
  ✓ Stock alerts
  ✓ Quick action links
```

### Screenshot 7 — Analytics Page
```
URL: http://localhost:5173/seller/analytics
What to show:
  ✓ Monthly revenue chart
  ✓ Category revenue pie chart
  ✓ Recommendation CTR performance bars
```

### Screenshot 8 — API Test Results
```
Run: node tests/test_all.js
Show the terminal with:
  ✓ 45+ tests passing
  ✓ Backend, Auth, Products, Cart, Orders, ML all green
```

---

## 🎓 Viva Explanation Guide

### Q: What is the recommendation system?
**A:** "The recommendation system uses three machine learning algorithms:
1. **Content-Based Filtering** — uses TF-IDF (Term Frequency-Inverse Document Frequency) to convert product descriptions and tags into vectors, then computes cosine similarity to find products with similar text features.
2. **Collaborative Filtering** — builds a user-item interaction matrix where rows are users and columns are products. We use cosine similarity between user vectors to find similar users, then recommend products they liked.
3. **Co-purchase Matrix** — tracks which products are bought together in the same order, building a frequency matrix for frequently bought together recommendations.
The final personalized feed combines CF (60%) + content-based on recently viewed (40%)."

### Q: What is TF-IDF?
**A:** "TF-IDF stands for Term Frequency–Inverse Document Frequency. TF measures how often a word appears in a product description. IDF penalizes words that appear in all products (like 'the', 'and'). The combined score highlights unique descriptive words. We then use cosine similarity on the TF-IDF vectors to measure how similar two products are — a score of 1.0 means identical, 0.0 means completely different."

### Q: How does JWT authentication work?
**A:** "When a user logs in, the server creates a signed JWT (JSON Web Token) containing user ID and role. This token is stored in localStorage. For every protected API request, the token is sent in the Authorization header as 'Bearer <token>'. The server middleware verifies the signature using the JWT_SECRET. If valid, the request proceeds. If expired, the frontend's Axios interceptor automatically requests a new token using the refresh token."

### Q: What is the tech stack?
**A:**
- **Frontend:** React 18 + Vite (fast build tool), React Router for navigation, Axios for API calls, Recharts for charts, Tailwind CSS for styling
- **Backend:** Node.js + Express.js REST API, MySQL2 for database, bcryptjs for password hashing, JWT for auth, Multer for file uploads
- **ML Service:** Python + Flask REST API, scikit-learn for TF-IDF vectorizer, Pandas for data manipulation, NumPy for matrix operations
- **Database:** MySQL 8.0 with 15 tables, foreign keys, indexes, and stored procedures

### Q: How does COD checkout work?
**A:** "The checkout is a 3-step process:
1. User enters delivery address with validation
2. User reviews cart items and address
3. User confirms and places order
The backend creates a database transaction that: inserts the order record, inserts line items (snapshotting product prices), deducts stock from each product, deletes the user's cart, and updates co-purchase pairs for recommendation learning. An email confirmation is sent (via console log in dev mode)."

### Q: How are images uploaded?
**A:** "Product images use multipart/form-data with Multer middleware on the Express server. Multer saves each image with a UUID filename to the /uploads/products/ folder. The filenames are stored in the product_images table. The frontend displays images by prepending the backend URL: http://localhost:5000/uploads/products/filename.jpg. Express serves the uploads folder as static files."

### Q: What databases tables are used?
**A:** "15 tables: users, sellers, categories, products, product_images, addresses, cart, orders, order_items, recently_viewed, reviews, product_pairs (for FBT), recommendation_events (for analytics), wishlist, and a full-text search index on products."

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| `DB_PASSWORD` error | Edit `backend/.env` with your MySQL password |
| MySQL connection refused | Start MySQL: `sudo service mysql start` |
| Port 5173 in use | Kill process: `kill $(lsof -t -i:5173)` |
| Port 5000 in use | Kill process: `kill $(lsof -t -i:5000)` |
| ML API 503 error | Start Flask: `cd recommender && python app.py` |
| Images not showing | Check `VITE_UPLOAD_URL` in `frontend/.env` |
| Empty recommendations | ML cold start — browse/add products first |
| `npm install` fails | Use Node.js 18+: `nvm use 18` |
| Python package error | Use: `pip install -r requirements.txt --break-system-packages` |

---

## 📋 API Quick Reference

```
Backend (http://localhost:5000/api/v1)
─────────────────────────────────────
POST /auth/register          Register user
POST /auth/login             Login user → returns JWT
GET  /auth/me                Get profile (🔒 auth required)
POST /auth/forgot-password   Send reset email

GET  /products               List all (filter: category, search, sort)
GET  /products/:id           Single product
POST /products               Create product (🔐 seller + image upload)

GET  /cart                   Get cart (🔒)
POST /cart                   Add item (🔒)
PUT  /cart/:id               Update qty (🔒)
DELETE /cart/:id             Remove item (🔒)

POST /orders                 Place COD order (🔒)
GET  /orders/my              Order history (🔒)

GET  /recommendations/trending           Trending products
GET  /recommendations/deals              Top deals
GET  /recommendations/similar/:id        Similar products
GET  /recommendations/frequently-bought/:id  FBT
GET  /recommendations/user/:id           Personalized (proxied to ML)

GET  /analytics/seller/dashboard         KPIs (🔐 seller)
GET  /analytics/seller/revenue           Revenue chart (🔐)

ML Service (http://localhost:5001)
────────────────────────────────────
GET /recommend/similar/:id           Content-based (TF-IDF)
GET /recommend/frequently-bought/:id Co-purchase matrix
GET /recommend/user/:id              Hybrid CF + content
GET /recommend/recently-viewed/:id   View history
GET /recommend/trending              Popularity-based
GET /recommend/deals                 Discount-based
POST /recommend/track                Track events
GET /health                          Service status
```

---

## 👥 Team & Credits

- **Ecommerce Platform:** React + Node.js + MySQL
- **Recommendation Engine:** Python Flask + scikit-learn
- **Database Design:** MySQL 8.0 with 15 tables
- **UI Design:** Minimal dark theme (Black + Purple + Orange)

---

*NexMart © 2024 — Built for educational purposes*
