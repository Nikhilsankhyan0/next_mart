"""
NexMart Recommendation Engine
==============================
Core ML logic:
  - TF-IDF + Cosine Similarity  → content-based (similar products)
  - Co-purchase matrix          → frequently bought together
  - User-item interaction matrix → collaborative filtering (personalized)
  - Weighted hybrid scorer      → blended recommendations
"""

import os
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler


# ──────────────────────────────────────────────────────────────
#  DATA LOADING
# ──────────────────────────────────────────────────────────────

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")

def load_data():
    """Load products and interactions CSVs into DataFrames."""
    products_path     = os.path.join(DATA_DIR, "products.csv")
    interactions_path = os.path.join(DATA_DIR, "interactions.csv")

    products     = pd.read_csv(products_path)
    interactions = pd.read_csv(interactions_path, parse_dates=["timestamp"])

    # Ensure correct types
    products["product_id"]     = products["product_id"].astype(int)
    interactions["user_id"]    = interactions["user_id"].astype(int)
    interactions["product_id"] = interactions["product_id"].astype(int)

    return products, interactions


# ──────────────────────────────────────────────────────────────
#  CONTENT-BASED MODEL  (TF-IDF on text features)
# ──────────────────────────────────────────────────────────────

class ContentBasedModel:
    """
    Builds a TF-IDF matrix from product text features
    (name + category + brand + tags + description) and
    computes cosine similarity between every product pair.
    """

    def __init__(self, products: pd.DataFrame):
        self.products = products.copy().reset_index(drop=True)
        self._build_tfidf()

    # ── Build ─────────────────────────────────────────────────
    def _build_soup(self, row) -> str:
        """Combine all text signals into one string per product."""
        parts = [
            str(row.get("name",        "") or ""),
            str(row.get("category",    "") or ""),
            str(row.get("brand",       "") or ""),
            # Tags repeated 3× to boost tag-based similarity
            " ".join([str(row.get("tags", "") or "")] * 3),
            str(row.get("description", "") or ""),
        ]
        # Replace commas in tags with spaces
        soup = " ".join(parts).replace(",", " ").lower()
        return soup

    def _build_tfidf(self):
        """Fit TF-IDF vectoriser and compute cosine similarity matrix."""
        self.products["_soup"] = self.products.apply(self._build_soup, axis=1)

        tfidf = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2),      # unigrams + bigrams
            min_df=1,
            max_features=5000,
        )
        tfidf_matrix = tfidf.fit_transform(self.products["_soup"])

        # Shape: (n_products, n_products)
        self.sim_matrix = cosine_similarity(tfidf_matrix, tfidf_matrix)
        # Map product_id → row index
        self.id_to_idx = {
            pid: idx
            for idx, pid in enumerate(self.products["product_id"])
        }
        self.idx_to_id = {v: k for k, v in self.id_to_idx.items()}

    # ── Query ─────────────────────────────────────────────────
    def get_similar(self, product_id: int, top_n: int = 8) -> list[dict]:
        """
        Return top-N similar products for a given product_id.
        Returns list of {product_id, score, ...product fields}.
        """
        if product_id not in self.id_to_idx:
            return []

        idx  = self.id_to_idx[product_id]
        sims = list(enumerate(self.sim_matrix[idx]))

        # Sort descending, skip self (score == 1.0 at own index)
        sims_sorted = sorted(sims, key=lambda x: x[1], reverse=True)
        sims_sorted = [(i, s) for i, s in sims_sorted if i != idx and s > 0]

        results = []
        for i, score in sims_sorted[:top_n]:
            pid = self.idx_to_id[i]
            row = self.products[self.products["product_id"] == pid].iloc[0]
            results.append({
                "product_id":     int(pid),
                "name":           row["name"],
                "category":       row["category"],
                "brand":          row["brand"],
                "price":          float(row["price"]),
                "original_price": float(row["original_price"]),
                "rating":         float(row["rating"]),
                "similarity_score": round(float(score), 4),
                "rec_type":       "similar",
            })
        return results

    def get_category_products(self, category: str, exclude_id: int, top_n: int = 6) -> list[dict]:
        """All products in same category (excluding one), sorted by rating."""
        df = self.products[
            (self.products["category"] == category) &
            (self.products["product_id"] != exclude_id)
        ].sort_values("rating", ascending=False).head(top_n)

        return df[["product_id", "name", "category", "brand", "price", "rating"]].to_dict("records")


# ──────────────────────────────────────────────────────────────
#  CO-PURCHASE MODEL  (frequently bought together)
# ──────────────────────────────────────────────────────────────

class CoPurchaseModel:
    """
    Builds a co-purchase frequency matrix from order history.
    For each product pair bought in the same user session,
    counts how many times they appear together.
    """

    def __init__(self, products: pd.DataFrame, interactions: pd.DataFrame):
        self.products     = products.copy()
        self.interactions = interactions.copy()
        self._build_matrix()

    def _build_matrix(self):
        """Compute co-purchase count matrix."""
        # Only purchase events
        purchases = self.interactions[
            self.interactions["action"] == "purchase"
        ][["user_id", "product_id"]].drop_duplicates()

        all_product_ids = self.products["product_id"].tolist()
        n               = len(all_product_ids)

        # Index mapping
        self.pid_to_idx = {pid: i for i, pid in enumerate(all_product_ids)}
        self.idx_to_pid = {i: pid for pid, i in self.pid_to_idx.items()}

        # Build n×n co-occurrence matrix
        matrix = np.zeros((n, n), dtype=np.float32)

        # Group by user and find all product pairs
        user_groups = purchases.groupby("user_id")["product_id"].apply(list)

        for pid_list in user_groups:
            for i in range(len(pid_list)):
                for j in range(i + 1, len(pid_list)):
                    a, b = pid_list[i], pid_list[j]
                    if a in self.pid_to_idx and b in self.pid_to_idx:
                        ia, ib = self.pid_to_idx[a], self.pid_to_idx[b]
                        matrix[ia][ib] += 1
                        matrix[ib][ia] += 1  # symmetric

        self.co_matrix = matrix

    def get_frequently_bought(self, product_id: int, top_n: int = 5) -> list[dict]:
        """
        Return top-N products most frequently bought with product_id.
        Falls back to content-based category peers if no co-purchase data.
        """
        if product_id not in self.pid_to_idx:
            return []

        idx      = self.pid_to_idx[product_id]
        counts   = self.co_matrix[idx]
        top_idxs = np.argsort(counts)[::-1]

        results = []
        for i in top_idxs:
            if len(results) >= top_n:
                break
            pid   = self.idx_to_pid[i]
            count = counts[i]
            if pid == product_id or count == 0:
                continue
            row = self.products[self.products["product_id"] == pid]
            if row.empty:
                continue
            row = row.iloc[0]
            results.append({
                "product_id":       int(pid),
                "name":             row["name"],
                "category":         row["category"],
                "brand":            row["brand"],
                "price":            float(row["price"]),
                "original_price":   float(row["original_price"]),
                "rating":           float(row["rating"]),
                "co_purchase_count": int(count),
                "rec_type":         "frequently_bought",
            })
        return results


# ──────────────────────────────────────────────────────────────
#  COLLABORATIVE FILTERING MODEL  (user-item matrix)
# ──────────────────────────────────────────────────────────────

class CollaborativeModel:
    """
    User-Item Interaction Matrix with weighted actions:
      purchase → 5 pts
      add_to_cart → 3 pts
      view → 1 pt
      review (rating) → rating value

    Uses cosine similarity on user vectors to find similar users,
    then surfaces products liked by those users (that the target
    user hasn't seen yet).
    """

    ACTION_WEIGHTS = {
        "purchase":    5.0,
        "add_to_cart": 3.0,
        "view":        1.0,
        "wishlist":    2.0,
        "review":      0.0,  # handled separately via rating
    }

    def __init__(self, products: pd.DataFrame, interactions: pd.DataFrame):
        self.products     = products.copy()
        self.interactions = interactions.copy()
        self._build_matrix()

    def _build_matrix(self):
        """Build weighted user-item matrix."""
        df = self.interactions.copy()

        # Compute action score
        df["score"] = df["action"].map(self.ACTION_WEIGHTS).fillna(0)

        # Add rating bonus where available
        df["rating_score"] = pd.to_numeric(df["rating"], errors="coerce").fillna(0)
        df["final_score"]  = df["score"] + df["rating_score"]

        # Aggregate: sum scores per (user, product)
        agg = df.groupby(["user_id", "product_id"])["final_score"].sum().reset_index()
        agg.columns = ["user_id", "product_id", "score"]

        # Pivot to matrix
        self.matrix = agg.pivot(index="user_id", columns="product_id", values="score").fillna(0)
        self.user_ids    = list(self.matrix.index)
        self.product_ids = list(self.matrix.columns)

        # Cosine similarity between users
        if len(self.user_ids) > 0:
            self.user_sim = cosine_similarity(self.matrix.values)
        else:
            self.user_sim = np.array([])

        # Map user_id → row index
        self.uid_to_idx = {uid: i for i, uid in enumerate(self.user_ids)}

    def get_user_history(self, user_id: int) -> list[int]:
        """Products the user has already interacted with."""
        if user_id not in self.uid_to_idx:
            return []
        idx    = self.uid_to_idx[user_id]
        row    = self.matrix.iloc[idx]
        return [int(pid) for pid in row[row > 0].index.tolist()]

    def get_personalized(self, user_id: int, top_n: int = 10) -> list[dict]:
        """
        Collaborative filtering recommendations for a user.
        Finds similar users → surface their top products →
        exclude items the target user has already seen.
        """
        if user_id not in self.uid_to_idx or len(self.user_sim) == 0:
            # Cold start: return bestsellers
            return self._cold_start(top_n)

        idx        = self.uid_to_idx[user_id]
        user_sims  = list(enumerate(self.user_sim[idx]))

        # Similar users sorted by similarity (exclude self)
        similar_users = sorted(user_sims, key=lambda x: x[1], reverse=True)
        similar_users = [(i, s) for i, s in similar_users if i != idx and s > 0]

        # Products already seen by target user
        seen_products = set(self.get_user_history(user_id))

        # Aggregate scores from similar users
        product_scores: dict[int, float] = {}

        for sim_idx, sim_score in similar_users[:5]:  # top-5 similar users
            similar_uid   = self.user_ids[sim_idx]
            sim_row       = self.matrix.iloc[sim_idx]
            # Products liked by similar user, not yet seen by target
            for pid in self.product_ids:
                if pid in seen_products:
                    continue
                item_score = sim_row.get(pid, 0)
                if item_score > 0:
                    product_scores[int(pid)] = (
                        product_scores.get(int(pid), 0) + item_score * sim_score
                    )

        # Sort by aggregated score
        sorted_products = sorted(
            product_scores.items(), key=lambda x: x[1], reverse=True
        )

        results = []
        for pid, score in sorted_products[:top_n]:
            row = self.products[self.products["product_id"] == pid]
            if row.empty:
                continue
            row = row.iloc[0]
            results.append({
                "product_id":     int(pid),
                "name":           row["name"],
                "category":       row["category"],
                "brand":          row["brand"],
                "price":          float(row["price"]),
                "original_price": float(row["original_price"]),
                "rating":         float(row["rating"]),
                "cf_score":       round(float(score), 4),
                "rec_type":       "personalized",
            })
        return results

    def _cold_start(self, top_n: int) -> list[dict]:
        """Fallback for new users: return top products by total_sold × rating."""
        df = self.products.copy()
        scaler    = MinMaxScaler()
        df["sold_norm"]   = scaler.fit_transform(df[["total_sold"]].fillna(0))
        df["rating_norm"] = scaler.fit_transform(df[["rating"]].fillna(0))
        df["cold_score"]  = df["sold_norm"] * 0.6 + df["rating_norm"] * 0.4
        top = df.nlargest(top_n, "cold_score")
        results = []
        for _, row in top.iterrows():
            results.append({
                "product_id":     int(row["product_id"]),
                "name":           row["name"],
                "category":       row["category"],
                "brand":          row["brand"],
                "price":          float(row["price"]),
                "original_price": float(row["original_price"]),
                "rating":         float(row["rating"]),
                "cf_score":       round(float(row["cold_score"]), 4),
                "rec_type":       "personalized_cold_start",
            })
        return results


# ──────────────────────────────────────────────────────────────
#  RECENTLY VIEWED TRACKER
# ──────────────────────────────────────────────────────────────

class RecentlyViewedModel:
    """
    Extracts each user's recently viewed products from the
    interactions log, sorted by timestamp descending.
    """

    def __init__(self, products: pd.DataFrame, interactions: pd.DataFrame):
        self.products     = products.copy()
        self.interactions = interactions.copy()
        self._build_index()

    def _build_index(self):
        """Pre-index sorted view history per user."""
        views = self.interactions[
            self.interactions["action"] == "view"
        ][["user_id", "product_id", "timestamp"]].copy()

        views = views.sort_values("timestamp", ascending=False)
        # Deduplicate — keep most recent view per (user, product)
        views = views.drop_duplicates(subset=["user_id", "product_id"])

        self._views = views

    def get_recently_viewed(self, user_id: int, top_n: int = 8) -> list[dict]:
        """Return most recently viewed products for a user."""
        user_views = self._views[self._views["user_id"] == user_id].head(top_n)

        results = []
        for _, row in user_views.iterrows():
            pid  = int(row["product_id"])
            prod = self.products[self.products["product_id"] == pid]
            if prod.empty:
                continue
            prod = prod.iloc[0]
            results.append({
                "product_id":     pid,
                "name":           prod["name"],
                "category":       prod["category"],
                "brand":          prod["brand"],
                "price":          float(prod["price"]),
                "original_price": float(prod["original_price"]),
                "rating":         float(prod["rating"]),
                "last_viewed":    str(row["timestamp"]),
                "rec_type":       "recently_viewed",
            })
        return results


# ──────────────────────────────────────────────────────────────
#  HYBRID RECOMMENDER  (combines all models)
# ──────────────────────────────────────────────────────────────

class HybridRecommender:
    """
    Orchestrates all models and provides a unified recommendation
    interface for the Flask API.
    """

    # Blend weights for personalized recs
    CF_WEIGHT      = 0.6
    CONTENT_WEIGHT = 0.4

    def __init__(self):
        print("⏳ Loading data...")
        self.products, self.interactions = load_data()

        print("⏳ Building content-based model (TF-IDF)...")
        self.content_model = ContentBasedModel(self.products)

        print("⏳ Building co-purchase model...")
        self.copurchase_model = CoPurchaseModel(self.products, self.interactions)

        print("⏳ Building collaborative filtering model...")
        self.cf_model = CollaborativeModel(self.products, self.interactions)

        print("⏳ Building recently-viewed index...")
        self.rv_model = RecentlyViewedModel(self.products, self.interactions)

        print("✅ Recommendation engine ready!")

    # ── Public API methods ────────────────────────────────────

    def get_similar_products(self, product_id: int, top_n: int = 8) -> dict:
        """Content-based similar products."""
        similar = self.content_model.get_similar(product_id, top_n)

        # Enrich with source product info
        source = self._get_product(product_id)
        return {
            "source_product": source,
            "recommendations": similar,
            "count": len(similar),
            "algorithm": "tfidf_cosine_similarity",
        }

    def get_frequently_bought(self, product_id: int, top_n: int = 5) -> dict:
        """Co-purchase based frequently-bought-together."""
        fbt = self.copurchase_model.get_frequently_bought(product_id, top_n)

        # If sparse data, supplement with content-based
        if len(fbt) < 3:
            source_row = self._get_product_row(product_id)
            if source_row is not None:
                extra = self.content_model.get_similar(product_id, top_n * 2)
                seen  = {r["product_id"] for r in fbt}
                for item in extra:
                    if item["product_id"] not in seen and len(fbt) < top_n:
                        item["rec_type"]       = "frequently_bought_content"
                        item["co_purchase_count"] = 0
                        fbt.append(item)
                        seen.add(item["product_id"])

        source = self._get_product(product_id)
        return {
            "source_product":  source,
            "recommendations": fbt,
            "count":           len(fbt),
            "algorithm":       "co_purchase_matrix",
        }

    def get_personalized(self, user_id: int, top_n: int = 12) -> dict:
        """
        Hybrid personalized recommendations:
        1. Collaborative filtering (CF)
        2. Content-based on recently viewed items
        3. Weighted blend + deduplication
        """
        # CF results
        cf_results = self.cf_model.get_personalized(user_id, top_n)

        # Recently viewed → get content-based for each viewed product
        rv = self.rv_model.get_recently_viewed(user_id, top_n=3)
        content_pool: list[dict] = []
        rv_seen = {r["product_id"] for r in rv}

        for viewed in rv[:2]:  # top-2 recently viewed as seeds
            similar = self.content_model.get_similar(viewed["product_id"], top_n=6)
            content_pool.extend(similar)

        # Merge and score
        combined: dict[int, dict] = {}

        for rank, item in enumerate(cf_results):
            pid = item["product_id"]
            combined[pid] = {**item, "_blend_score": item["cf_score"] * self.CF_WEIGHT}

        for rank, item in enumerate(content_pool):
            pid = item["product_id"]
            if pid in rv_seen:
                continue
            content_score = item["similarity_score"] * self.CONTENT_WEIGHT
            if pid in combined:
                combined[pid]["_blend_score"] += content_score
                combined[pid]["rec_type"] = "personalized_hybrid"
            else:
                combined[pid] = {
                    **item,
                    "_blend_score": content_score,
                    "rec_type":    "personalized_content",
                }

        # Sort by blend score
        sorted_items = sorted(
            combined.values(), key=lambda x: x["_blend_score"], reverse=True
        )

        # Remove internal key
        results = []
        for item in sorted_items[:top_n]:
            item.pop("_blend_score", None)
            item.pop("similarity_score", None)
            item.pop("cf_score", None)
            results.append(item)

        # Enrich with recently_viewed list
        return {
            "user_id":         user_id,
            "recently_viewed": rv,
            "recommendations": results,
            "count":           len(results),
            "algorithm":       "hybrid_cf_content",
        }

    def get_recently_viewed(self, user_id: int, top_n: int = 8) -> dict:
        """User's recently viewed products."""
        rv = self.rv_model.get_recently_viewed(user_id, top_n)
        return {
            "user_id":          user_id,
            "recently_viewed":  rv,
            "count":            len(rv),
        }

    def get_trending(self, top_n: int = 10, category: str = None) -> dict:
        """Top products by total_sold × rating score."""
        df = self.products.copy()
        if category:
            df = df[df["category"].str.lower() == category.lower()]

        scaler = MinMaxScaler()
        if df.empty:
            return {"recommendations": [], "count": 0}

        df = df.copy()
        df["sold_norm"]   = scaler.fit_transform(df[["total_sold"]].fillna(0))
        df["rating_norm"] = scaler.fit_transform(df[["rating"]].fillna(0))
        df["trend_score"] = df["sold_norm"] * 0.6 + df["rating_norm"] * 0.4
        top = df.nlargest(top_n, "trend_score")

        results = []
        for _, row in top.iterrows():
            results.append({
                "product_id":     int(row["product_id"]),
                "name":           row["name"],
                "category":       row["category"],
                "brand":          row["brand"],
                "price":          float(row["price"]),
                "original_price": float(row["original_price"]),
                "rating":         float(row["rating"]),
                "total_sold":     int(row["total_sold"]),
                "trend_score":    round(float(row["trend_score"]), 4),
                "rec_type":       "trending",
            })
        return {
            "recommendations": results,
            "count":           len(results),
            "category_filter": category,
            "algorithm":       "popularity_weighted",
        }

    def get_top_deals(self, top_n: int = 10) -> dict:
        """Products with highest discount percentage."""
        df = self.products.copy()
        df["discount_pct"] = (
            (df["original_price"] - df["price"]) / df["original_price"] * 100
        ).round(1)
        top = df[df["discount_pct"] > 0].nlargest(top_n, "discount_pct")

        results = []
        for _, row in top.iterrows():
            results.append({
                "product_id":     int(row["product_id"]),
                "name":           row["name"],
                "category":       row["category"],
                "brand":          row["brand"],
                "price":          float(row["price"]),
                "original_price": float(row["original_price"]),
                "discount_pct":   float(row["discount_pct"]),
                "rating":         float(row["rating"]),
                "rec_type":       "top_deal",
            })
        return {"recommendations": results, "count": len(results)}

    # ── Internal helpers ──────────────────────────────────────

    def _get_product(self, product_id: int) -> dict | None:
        row = self.products[self.products["product_id"] == product_id]
        if row.empty:
            return None
        r = row.iloc[0]
        return {
            "product_id":     int(r["product_id"]),
            "name":           r["name"],
            "category":       r["category"],
            "brand":          r["brand"],
            "price":          float(r["price"]),
            "original_price": float(r["original_price"]),
            "rating":         float(r["rating"]),
        }

    def _get_product_row(self, product_id: int):
        row = self.products[self.products["product_id"] == product_id]
        return row.iloc[0] if not row.empty else None

    def get_product_list(self) -> list[dict]:
        """All products as list of dicts (for /products endpoint)."""
        return self.products[[
            "product_id", "name", "category", "brand",
            "price", "original_price", "rating", "total_sold"
        ]].to_dict("records")
