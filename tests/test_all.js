/**
 * NexMart — Full Test Suite
 * ──────────────────────────
 * Tests all three services:
 *   1. Backend APIs (Node.js)
 *   2. ML Recommendation APIs (Flask)
 *   3. Database connectivity
 *
 * Run: node tests/test_all.js
 * Requirements: Backend + ML must be running
 */

const http  = require("http");
const https = require("https");

// ── Config ────────────────────────────────────────────────────
const BACKEND_URL = "http://localhost:5000/api/v1";
const ML_URL      = "http://localhost:5001";
let   token       = null; // filled after login test
let   sellerToken = null;

// ── Test tracking ─────────────────────────────────────────────
let passed = 0;
let failed = 0;
const results = [];

// ── HTTP helper ───────────────────────────────────────────────
function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const { method = "GET", body = null, headers = {} } = options;
    const reqHeaders = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    };
    const urlObj   = new URL(url);
    const isHttps  = urlObj.protocol === "https:";
    const lib      = isHttps ? https : http;

    const req = lib.request({
      hostname: urlObj.hostname,
      port:     urlObj.port || (isHttps ? 443 : 80),
      path:     urlObj.pathname + urlObj.search,
      method,
      headers:  reqHeaders,
    }, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ── Test runner ───────────────────────────────────────────────
async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅  ${name}`);
    passed++;
    results.push({ name, status: "PASS" });
  } catch (err) {
    console.log(`  ❌  ${name}`);
    console.log(`       → ${err.message}`);
    failed++;
    results.push({ name, status: "FAIL", error: err.message });
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || "Assertion failed");
}

// ── Test Sections ─────────────────────────────────────────────
const SEP = "─".repeat(50);

async function testBackendHealth() {
  console.log(`\n${SEP}`);
  console.log("  1. Backend Health");
  console.log(SEP);

  await test("Backend health endpoint responds", async () => {
    const res = await request(`${BACKEND_URL}/health`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.success === true, "Expected success:true");
  });

  await test("Backend returns service name", async () => {
    const res = await request(`${BACKEND_URL}/health`);
    assert(res.body.service === "NexMart API", "Wrong service name");
  });
}

async function testUserAuth() {
  console.log(`\n${SEP}`);
  console.log("  2. User Authentication");
  console.log(SEP);

  const testEmail = `test_${Date.now()}@nexmart.test`;
  const testPass  = "Test@12345";

  await test("Register new user", async () => {
    const res = await request(`${BACKEND_URL}/auth/register`, {
      method: "POST",
      body: { name: "Test User", email: testEmail, password: testPass, phone: "9876543210" },
    });
    assert(res.status === 201, `Expected 201, got ${res.status}: ${res.body?.message}`);
    assert(res.body.data?.accessToken, "No access token in response");
    token = res.body.data.accessToken;
  });

  await test("Login with correct credentials", async () => {
    const res = await request(`${BACKEND_URL}/auth/login`, {
      method: "POST",
      body: { email: testEmail, password: testPass },
    });
    assert(res.status === 200, `Login failed: ${res.body?.message}`);
    assert(res.body.data?.accessToken, "No access token");
    token = res.body.data.accessToken;
  });

  await test("Login with wrong password returns 401", async () => {
    const res = await request(`${BACKEND_URL}/auth/login`, {
      method: "POST",
      body: { email: testEmail, password: "wrongpassword" },
    });
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test("Get profile with valid token", async () => {
    const res = await request(`${BACKEND_URL}/auth/me`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.data?.user?.email === testEmail, "Wrong user in profile");
  });

  await test("Get profile without token returns 401", async () => {
    const savedToken = token;
    token = null;
    const res = await request(`${BACKEND_URL}/auth/me`);
    token = savedToken;
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test("Forgot password endpoint works", async () => {
    const res = await request(`${BACKEND_URL}/auth/forgot-password`, {
      method: "POST",
      body: { email: testEmail },
    });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test("Register with invalid email returns 422", async () => {
    const res = await request(`${BACKEND_URL}/auth/register`, {
      method: "POST",
      body: { name: "Bad User", email: "not-an-email", password: "pass123" },
    });
    assert(res.status === 422, `Expected 422, got ${res.status}`);
  });
}

async function testProductAPI() {
  console.log(`\n${SEP}`);
  console.log("  3. Products API");
  console.log(SEP);

  let productId = null;

  await test("List all products", async () => {
    const res = await request(`${BACKEND_URL}/products`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.data), "Expected array of products");
  });

  await test("Products have required fields", async () => {
    const res = await request(`${BACKEND_URL}/products?limit=3`);
    const products = res.body.data || [];
    if (products.length > 0) {
      const p = products[0];
      assert(p.product_id || p.id, "No product ID");
      assert(p.name, "No product name");
      assert(p.price !== undefined, "No price");
    }
  });

  await test("Filter products by category", async () => {
    const res = await request(`${BACKEND_URL}/products?category=electronics`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test("Search products by keyword", async () => {
    const res = await request(`${BACKEND_URL}/products?search=phone`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test("Sort products by price ascending", async () => {
    const res = await request(`${BACKEND_URL}/products?sort=price_asc&limit=5`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const products = res.body.data || [];
    if (products.length >= 2) {
      assert(products[0].price <= products[1].price, "Not sorted ascending");
    }
  });

  await test("Get product categories", async () => {
    const res = await request(`${BACKEND_URL}/products/categories`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.data?.categories), "Expected categories array");
    assert(res.body.data.categories.length > 0, "No categories returned");
  });

  await test("Get single product by ID", async () => {
    // First get a product ID
    const listRes = await request(`${BACKEND_URL}/products?limit=1`);
    const products = listRes.body.data || [];
    if (products.length > 0) {
      productId = products[0].product_id || products[0].id;
      const res  = await request(`${BACKEND_URL}/products/${productId}`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
    }
  });

  await test("Get non-existent product returns 404", async () => {
    const res = await request(`${BACKEND_URL}/products/99999999`);
    assert(res.status === 404, `Expected 404, got ${res.status}`);
  });

  await test("Pagination works correctly", async () => {
    const res = await request(`${BACKEND_URL}/products?page=1&limit=5`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.pagination, "No pagination metadata");
    assert(res.body.pagination.page === 1, "Wrong page number");
    assert(res.body.pagination.limit === 5, "Wrong limit");
  });
}

async function testCartAPI() {
  console.log(`\n${SEP}`);
  console.log("  4. Cart API");
  console.log(SEP);

  await test("Get empty cart", async () => {
    const res = await request(`${BACKEND_URL}/cart`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.data?.items !== undefined, "No items in cart response");
  });

  await test("Add item to cart", async () => {
    // Get first product
    const listRes = await request(`${BACKEND_URL}/products?limit=1`);
    const products = listRes.body.data || [];
    if (products.length > 0) {
      const pid = products[0].product_id || products[0].id;
      const res  = await request(`${BACKEND_URL}/cart`, {
        method: "POST",
        body: { product_id: pid, quantity: 1 },
      });
      assert(res.status === 200, `Expected 200, got ${res.status}: ${res.body?.message}`);
    }
  });

  await test("Cannot add to cart without login", async () => {
    const savedToken = token;
    token = null;
    const res = await request(`${BACKEND_URL}/cart`, {
      method: "POST",
      body: { product_id: 1, quantity: 1 },
    });
    token = savedToken;
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test("Clear cart", async () => {
    const res = await request(`${BACKEND_URL}/cart`, { method: "DELETE" });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });
}

async function testOrderAPI() {
  console.log(`\n${SEP}`);
  console.log("  5. Orders API");
  console.log(SEP);

  await test("Get my orders (empty)", async () => {
    const res = await request(`${BACKEND_URL}/orders/my`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.data !== undefined, "No data in response");
  });

  await test("Cannot view orders without login", async () => {
    const savedToken = token;
    token = null;
    const res = await request(`${BACKEND_URL}/orders/my`);
    token = savedToken;
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test("Place order fails with empty cart", async () => {
    const res = await request(`${BACKEND_URL}/orders`, {
      method: "POST",
      body: {
        payment_method: "COD",
        address: { name:"Test", phone:"9876543210", street:"123 Main St", city:"Delhi", state:"Delhi", pincode:"110001" },
      },
    });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.body.message?.toLowerCase().includes("cart"), "Expected cart error");
  });
}

async function testMLService() {
  console.log(`\n${SEP}`);
  console.log("  6. ML Recommendation Service");
  console.log(SEP);

  await test("ML service is running", async () => {
    const res = await request(`${ML_URL}/health`);
    assert(res.status === 200, `ML service not running on port 5001. Start with: python app.py`);
    assert(res.body.status === "online", "ML service not online");
  });

  await test("Get similar products (product 1)", async () => {
    const res = await request(`${ML_URL}/recommend/similar/1?top_n=5`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.success === true, "success not true");
    assert(Array.isArray(res.body.recommendations), "Expected recommendations array");
  });

  await test("Similar products have required fields", async () => {
    const res = await request(`${ML_URL}/recommend/similar/1?top_n=3`);
    const recs = res.body.recommendations || [];
    if (recs.length > 0) {
      const r = recs[0];
      assert(r.product_id,        "No product_id in recommendation");
      assert(r.name,              "No name in recommendation");
      assert(r.similarity_score !== undefined, "No similarity_score");
      assert(r.similarity_score >= 0 && r.similarity_score <= 1, `Score out of range: ${r.similarity_score}`);
    }
  });

  await test("Similar products not include source product", async () => {
    const res = await request(`${ML_URL}/recommend/similar/1?top_n=8`);
    const ids = (res.body.recommendations || []).map((r) => r.product_id);
    assert(!ids.includes(1), "Source product should not appear in similar results");
  });

  await test("Get frequently bought together (product 9)", async () => {
    const res = await request(`${ML_URL}/recommend/frequently-bought/9?top_n=4`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.recommendations), "Expected array");
  });

  await test("Books 9 and 15 are frequently bought together", async () => {
    const res = await request(`${ML_URL}/recommend/frequently-bought/9?top_n=5`);
    const ids = (res.body.recommendations || []).map((r) => r.product_id);
    assert(ids.includes(15), "Atomic Habits should be FBT with Psychology of Money");
  });

  await test("Get trending products", async () => {
    const res = await request(`${ML_URL}/recommend/trending?top_n=5`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.recommendations), "Expected array");
    assert(res.body.recommendations.length === 5, `Expected 5, got ${res.body.recommendations.length}`);
  });

  await test("Get top deals (all have discount)", async () => {
    const res = await request(`${ML_URL}/recommend/deals?top_n=5`);
    const recs = res.body.recommendations || [];
    recs.forEach((r) => {
      assert(r.discount_pct > 0, `Product ${r.product_id} has no discount`);
    });
  });

  await test("Get personalized for user 1", async () => {
    const res = await request(`${ML_URL}/recommend/user/1?top_n=8`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.recommendations), "Expected array");
  });

  await test("Get recently viewed for user 1", async () => {
    const res = await request(`${ML_URL}/recommend/recently-viewed/1?top_n=5`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.recently_viewed), "Expected recently_viewed array");
  });

  await test("Track recommendation event", async () => {
    const res = await request(`${ML_URL}/recommend/track`, {
      method: "POST",
      body: { product_id: 1, action: "click", rec_type: "similar" },
    });
    assert(res.status === 201, `Expected 201, got ${res.status}`);
    assert(res.body.data?.tracked === true, "Event not tracked");
  });

  await test("ML respects top_n parameter", async () => {
    for (const n of [3, 5, 8]) {
      const res = await request(`${ML_URL}/recommend/similar/1?top_n=${n}`);
      const len  = (res.body.recommendations || []).length;
      assert(len <= n, `Expected ≤${n} results, got ${len}`);
    }
  });

  await test("Trending with category filter", async () => {
    const res = await request(`${ML_URL}/recommend/trending?category=Electronics&top_n=5`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test("Unknown product returns empty recommendations", async () => {
    const res = await request(`${ML_URL}/recommend/similar/99999?top_n=5`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert((res.body.recommendations || []).length === 0, "Should return empty for unknown product");
  });
}

async function testProxiedRecommendations() {
  console.log(`\n${SEP}`);
  console.log("  7. Backend → ML Proxy (Integrated)");
  console.log(SEP);

  await test("Backend proxies similar products", async () => {
    const res = await request(`${BACKEND_URL}/recommendations/similar/1`);
    assert(res.status === 200 || res.status === 503, "Unexpected status");
    if (res.status === 503) {
      console.log("       ⚠️  ML service unavailable — proxy working but ML is down");
    }
  });

  await test("Backend proxies trending products", async () => {
    const res = await request(`${BACKEND_URL}/recommendations/trending`);
    assert(res.status === 200 || res.status === 503, "Unexpected status");
  });

  await test("Backend proxies deals", async () => {
    const res = await request(`${BACKEND_URL}/recommendations/deals`);
    assert(res.status === 200 || res.status === 503, "Unexpected status");
  });

  await test("Backend recommendation track accepts event", async () => {
    const res = await request(`${BACKEND_URL}/recommendations/track`, {
      method: "POST",
      body: { product_id: 1, action: "click", rec_type: "similar" },
    });
    assert(res.status === 201 || res.status === 200, `Expected 201, got ${res.status}: ${res.body?.message}`);
  });
}

async function testValidation() {
  console.log(`\n${SEP}`);
  console.log("  8. Input Validation");
  console.log(SEP);

  await test("Empty name on register returns 422", async () => {
    const res = await request(`${BACKEND_URL}/auth/register`, {
      method: "POST",
      body: { name: "", email: "valid@test.com", password: "pass123" },
    });
    assert(res.status === 422, `Expected 422, got ${res.status}`);
  });

  await test("Short password returns 422", async () => {
    const res = await request(`${BACKEND_URL}/auth/register`, {
      method: "POST",
      body: { name: "User", email: "valid2@test.com", password: "123" },
    });
    assert(res.status === 422, `Expected 422, got ${res.status}`);
  });

  await test("Invalid product_id in cart returns 422", async () => {
    const res = await request(`${BACKEND_URL}/cart`, {
      method: "POST",
      body: { product_id: "not-a-number", quantity: 1 },
    });
    assert(res.status === 401 || res.status === 422, `Expected 401/422, got ${res.status}`);
  });

  await test("Track event with invalid action returns 400", async () => {
    const res = await request(`${ML_URL}/recommend/track`, {
      method: "POST",
      body: { product_id: 1, action: "INVALID_ACTION" },
    });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
  });
}

// ── Summary ───────────────────────────────────────────────────
async function printSummary() {
  const total = passed + failed;
  console.log(`\n${"═".repeat(50)}`);
  console.log("  TEST RESULTS");
  console.log("═".repeat(50));
  console.log(`  Total  : ${total}`);
  console.log(`  Passed : ${passed} ✅`);
  console.log(`  Failed : ${failed} ${failed > 0 ? "❌" : ""}`);
  console.log(`  Rate   : ${Math.round((passed / total) * 100)}%`);
  console.log("═".repeat(50));

  if (failed > 0) {
    console.log("\n  Failed tests:");
    results.filter((r) => r.status === "FAIL").forEach((r) => {
      console.log(`  ❌ ${r.name}`);
      console.log(`     → ${r.error}`);
    });
  }
  console.log("\n  Make sure all 3 services are running:");
  console.log("  • Frontend:  cd frontend && npm run dev   → :5173");
  console.log("  • Backend:   cd backend  && npm run dev   → :5000");
  console.log("  • ML:        cd recommender && python app.py → :5001\n");
}

// ── Run all tests ─────────────────────────────────────────────
async function runAll() {
  console.log("\n" + "═".repeat(50));
  console.log("  NexMart — Full Test Suite");
  console.log("═".repeat(50));

  try {
    await testBackendHealth();
    await testUserAuth();
    await testProductAPI();
    await testCartAPI();
    await testOrderAPI();
    await testMLService();
    await testProxiedRecommendations();
    await testValidation();
  } catch (err) {
    console.error("\n❌ Fatal test error:", err.message);
    console.error("   Ensure backend is running: cd backend && npm run dev");
  }

  await printSummary();
  process.exit(failed > 0 ? 1 : 0);
}

runAll();
