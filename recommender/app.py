"""
NexMart Recommendation API
==========================
Flask REST API - All recommendation endpoints.

Start (Windows): python -m flask run --port 5001 --app app.py
  OR:            python app.py
  OR:            double-click run.bat

Start (Mac/Linux): python app.py
"""

import time
import sys
import os

# ── Ensure correct working directory ─────────────────────────
# This fixes import errors when running from different directories
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from flask import Flask, jsonify, request
    from flask_cors import CORS
except ImportError:
    print("\n❌ Flask not found!")
    print("   Fix on Windows: run fix_windows.bat")
    print("   Fix manually:   python -m pip install flask flask-cors")
    sys.exit(1)

try:
    from models.recommender import HybridRecommender
except ImportError as e:
    print(f"\n❌ Cannot load recommender model: {e}")
    print("   Make sure you are in the recommender/ directory")
    sys.exit(1)

# ── App setup ─────────────────────────────────────────────────
app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False

# Allow requests from frontend (port 5173) and backend (port 5000)
CORS(app, origins=[
    "http://localhost:5173",
    "http://localhost:5000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5000",
    "*"
])

# ── Load recommendation engine at startup ─────────────────────
print("\n🚀 Starting NexMart Recommendation Engine...\n")
try:
    engine = HybridRecommender()
    print("\n✅ Recommendation engine ready!\n")
except Exception as e:
    print(f"\n❌ Failed to load engine: {e}")
    engine = None


# ── Helpers ───────────────────────────────────────────────────
def ok(data, message="Success", elapsed=None):
    resp = {"success": True, "message": message, **data}
    if elapsed:
        resp["response_time_ms"] = round(elapsed * 1000, 2)
    return jsonify(resp)

def err(message, code=400):
    return jsonify({"success": False, "error": message}), code

def engine_check():
    if engine is None:
        return err("Recommendation engine not loaded. Check server logs.", 503)
    return None

def top_n():
    try:
        return max(1, min(30, int(request.args.get("top_n", 8))))
    except:
        return 8


# ── CORS headers on every response ───────────────────────────
@app.after_request
def add_cors(response):
    response.headers["Access-Control-Allow-Origin"]  = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response

@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        resp = jsonify({"ok": True})
        resp.headers["Access-Control-Allow-Origin"]  = "*"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        return resp


# ── Routes ────────────────────────────────────────────────────

@app.route("/")
@app.route("/health")
def health():
    return ok({
        "service":  "NexMart Recommendation Engine",
        "version":  "1.0.0",
        "status":   "online",
        "products": len(engine.products) if engine else 0,
        "endpoints": [
            "GET /recommend/user/<id>",
            "GET /recommend/similar/<id>",
            "GET /recommend/frequently-bought/<id>",
            "GET /recommend/recently-viewed/<id>",
            "GET /recommend/trending",
            "GET /recommend/deals",
            "POST /recommend/track",
        ]
    })

@app.route("/api/docs")
def docs():
    return ok({
        "base_url": "http://localhost:5001",
        "endpoints": {
            "GET /recommend/similar/<id>":            "TF-IDF similar products",
            "GET /recommend/frequently-bought/<id>":  "Co-purchase FBT",
            "GET /recommend/user/<id>":               "Personalized hybrid recs",
            "GET /recommend/recently-viewed/<id>":    "User view history",
            "GET /recommend/trending":                "Popularity-based trending",
            "GET /recommend/deals":                   "Top discount products",
            "POST /recommend/track":                  "Track rec events",
        }
    })

# ── 1. Similar products ───────────────────────────────────────
@app.route("/recommend/similar/<int:product_id>")
def similar(product_id):
    e = engine_check()
    if e: return e
    t0 = time.perf_counter()
    try:
        result = engine.get_similar_products(product_id, top_n())
        return ok(result, "Similar products", time.perf_counter() - t0)
    except Exception as ex:
        return err(str(ex), 500)

# ── 2. Frequently bought together ────────────────────────────
@app.route("/recommend/frequently-bought/<int:product_id>")
def fbt(product_id):
    e = engine_check()
    if e: return e
    t0 = time.perf_counter()
    try:
        result = engine.get_frequently_bought(product_id, top_n())
        return ok(result, "Frequently bought together", time.perf_counter() - t0)
    except Exception as ex:
        return err(str(ex), 500)

# ── 3. Personalized for user ─────────────────────────────────
@app.route("/recommend/user/<int:user_id>")
def personalized(user_id):
    e = engine_check()
    if e: return e
    t0 = time.perf_counter()
    try:
        result = engine.get_personalized(user_id, top_n())
        return ok(result, "Personalized recommendations", time.perf_counter() - t0)
    except Exception as ex:
        return err(str(ex), 500)

# ── 4. Recently viewed ────────────────────────────────────────
@app.route("/recommend/recently-viewed/<int:user_id>")
def recently_viewed(user_id):
    e = engine_check()
    if e: return e
    t0 = time.perf_counter()
    try:
        result = engine.get_recently_viewed(user_id, top_n())
        return ok(result, "Recently viewed", time.perf_counter() - t0)
    except Exception as ex:
        return err(str(ex), 500)

# ── 5. Trending ───────────────────────────────────────────────
@app.route("/recommend/trending")
def trending():
    e = engine_check()
    if e: return e
    t0       = time.perf_counter()
    category = request.args.get("category")
    try:
        result = engine.get_trending(top_n(), category)
        return ok(result, "Trending products", time.perf_counter() - t0)
    except Exception as ex:
        return err(str(ex), 500)

# ── 6. Deals ─────────────────────────────────────────────────
@app.route("/recommend/deals")
def deals():
    e = engine_check()
    if e: return e
    t0 = time.perf_counter()
    try:
        result = engine.get_top_deals(top_n())
        return ok(result, "Top deals", time.perf_counter() - t0)
    except Exception as ex:
        return err(str(ex), 500)

# ── 7. Track event ────────────────────────────────────────────
@app.route("/recommend/track", methods=["POST", "OPTIONS"])
def track():
    if request.method == "OPTIONS":
        return ok({"ok": True})
    data = request.get_json(silent=True) or {}
    product_id = data.get("product_id")
    action     = data.get("action")
    if not product_id or not action:
        return err("product_id and action are required", 400)
    valid = {"view","click","add_to_cart","purchase","wishlist","review","impression"}
    if action not in valid:
        return err(f"Invalid action. Must be one of: {', '.join(valid)}", 400)
    # In-memory tracking (no DB in this demo)
    print(f"  📊 Event: user={data.get('user_id')} product={product_id} action={action} type={data.get('rec_type','direct')}")
    return ok({"tracked": True, "event": data}, "Event tracked", None), 201

# ── 8. Product list ───────────────────────────────────────────
@app.route("/products")
def products():
    e = engine_check()
    if e: return e
    try:
        prods = engine.get_product_list()
        return ok({"products": prods, "count": len(prods)})
    except Exception as ex:
        return err(str(ex), 500)

# ── Error handlers ────────────────────────────────────────────
@app.errorhandler(404)
def not_found(e):
    return err(f"Endpoint not found: {request.path}", 404)

@app.errorhandler(500)
def server_error(e):
    return err("Internal server error", 500)

# ── Entry point ───────────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.environ.get("FLASK_PORT", 5001))
    print("=" * 50)
    print("  NexMart Recommendation Service")
    print(f"  Running on: http://localhost:{port}")
    print(f"  Health:     http://localhost:{port}/health")
    print("=" * 50 + "\n")
    app.run(host="0.0.0.0", port=port, debug=False, use_reloader=False)
