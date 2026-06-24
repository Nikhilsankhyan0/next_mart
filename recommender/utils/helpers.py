"""
NexMart Recommender Utilities
==============================
Helper functions for preprocessing, evaluation, and formatting.
"""

import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity


# ──────────────────────────────────────────────────────────────
#  PREPROCESSING
# ──────────────────────────────────────────────────────────────

def clean_text(text: str) -> str:
    """Lowercase, strip punctuation, normalize whitespace."""
    import re
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r"[^\w\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def build_product_soup(row: pd.Series, weights: dict = None) -> str:
    """
    Combine product fields into a single text string for TF-IDF.
    weights controls how many times each field is repeated.

    Default weights: tags×3, category×2, name×2, brand×1, description×1
    """
    if weights is None:
        weights = {
            "name":        2,
            "category":    2,
            "brand":       1,
            "tags":        3,
            "description": 1,
        }
    parts = []
    for field, repeat in weights.items():
        val = str(row.get(field, "") or "").replace(",", " ")
        parts.extend([clean_text(val)] * repeat)
    return " ".join(parts)


def normalize_scores(scores: np.ndarray) -> np.ndarray:
    """Min-max normalize an array of scores to [0, 1]."""
    min_val = scores.min()
    max_val = scores.max()
    if max_val == min_val:
        return np.ones_like(scores)
    return (scores - min_val) / (max_val - min_val)


def compute_jaccard(set_a: set, set_b: set) -> float:
    """Jaccard similarity between two sets (e.g., tag sets)."""
    if not set_a or not set_b:
        return 0.0
    intersection = set_a & set_b
    union        = set_a | set_b
    return len(intersection) / len(union)


def tag_similarity(tags_a: str, tags_b: str) -> float:
    """Jaccard similarity between two comma-separated tag strings."""
    set_a = {t.strip() for t in str(tags_a).split(",") if t.strip()}
    set_b = {t.strip() for t in str(tags_b).split(",") if t.strip()}
    return compute_jaccard(set_a, set_b)


def price_similarity(price_a: float, price_b: float, tolerance: float = 2.0) -> float:
    """
    Score from 0–1 based on price ratio proximity.
    tolerance=2.0 means products up to 2× price apart get partial score.
    """
    if price_a <= 0 or price_b <= 0:
        return 0.0
    ratio = max(price_a, price_b) / min(price_a, price_b)
    if ratio <= 1.0:
        return 1.0
    if ratio >= tolerance:
        return 0.0
    return 1.0 - (ratio - 1.0) / (tolerance - 1.0)


# ──────────────────────────────────────────────────────────────
#  INTERACTION SCORING
# ──────────────────────────────────────────────────────────────

ACTION_WEIGHTS = {
    "purchase":    5.0,
    "add_to_cart": 3.0,
    "wishlist":    2.0,
    "view":        1.0,
    "review":      0.0,
}

def compute_interaction_scores(interactions: pd.DataFrame) -> pd.DataFrame:
    """
    Convert raw interaction events to weighted scores per (user, product).
    Returns a DataFrame with columns: user_id, product_id, score.
    """
    df = interactions.copy()
    df["action_score"] = df["action"].map(ACTION_WEIGHTS).fillna(0)
    df["rating_score"] = pd.to_numeric(df.get("rating", 0), errors="coerce").fillna(0)
    df["total_score"]  = df["action_score"] + df["rating_score"]

    agg = (
        df.groupby(["user_id", "product_id"])["total_score"]
        .sum()
        .reset_index()
        .rename(columns={"total_score": "score"})
    )
    return agg


def build_user_item_matrix(
    interactions: pd.DataFrame,
    user_col: str = "user_id",
    item_col: str = "product_id",
    score_col: str = "score",
) -> pd.DataFrame:
    """Pivot interaction scores into a user × item matrix."""
    agg = compute_interaction_scores(interactions)
    matrix = agg.pivot(index=user_col, columns=item_col, values=score_col).fillna(0)
    return matrix


# ──────────────────────────────────────────────────────────────
#  EVALUATION METRICS
# ──────────────────────────────────────────────────────────────

def precision_at_k(recommended: list, relevant: set, k: int) -> float:
    """
    Precision@K: fraction of top-K recommendations that are relevant.
    """
    if not recommended or k == 0:
        return 0.0
    top_k = recommended[:k]
    hits  = sum(1 for item in top_k if item in relevant)
    return hits / k


def recall_at_k(recommended: list, relevant: set, k: int) -> float:
    """
    Recall@K: fraction of relevant items found in top-K.
    """
    if not relevant or k == 0:
        return 0.0
    top_k = recommended[:k]
    hits  = sum(1 for item in top_k if item in relevant)
    return hits / len(relevant)


def ndcg_at_k(recommended: list, relevant: set, k: int) -> float:
    """
    Normalized Discounted Cumulative Gain @ K.
    Rewards relevant items appearing earlier in the list.
    """
    if not recommended or not relevant or k == 0:
        return 0.0

    dcg = 0.0
    for rank, item in enumerate(recommended[:k], start=1):
        if item in relevant:
            dcg += 1.0 / np.log2(rank + 1)

    # Ideal DCG: all relevant items at top positions
    ideal_hits = min(len(relevant), k)
    idcg = sum(1.0 / np.log2(rank + 1) for rank in range(1, ideal_hits + 1))

    return dcg / idcg if idcg > 0 else 0.0


def coverage(all_recommendations: list[list], total_items: int) -> float:
    """
    Catalog coverage: fraction of unique items ever recommended.
    """
    if total_items == 0:
        return 0.0
    recommended_items = set(item for rec_list in all_recommendations for item in rec_list)
    return len(recommended_items) / total_items


def intra_list_diversity(
    recommended_ids: list[int],
    products: pd.DataFrame,
    sim_matrix: np.ndarray,
    id_to_idx: dict,
) -> float:
    """
    Intra-list diversity: average pairwise dissimilarity (1 - similarity)
    among recommended items. Higher = more diverse recommendations.
    """
    if len(recommended_ids) < 2:
        return 0.0

    idxs = [id_to_idx[pid] for pid in recommended_ids if pid in id_to_idx]
    if len(idxs) < 2:
        return 0.0

    pairs  = [(i, j) for i in range(len(idxs)) for j in range(i + 1, len(idxs))]
    scores = [1.0 - sim_matrix[idxs[i]][idxs[j]] for i, j in pairs]
    return float(np.mean(scores))


def evaluate_model(
    cf_model,
    content_model,
    interactions: pd.DataFrame,
    test_users: list[int],
    k: int = 10,
) -> dict:
    """
    Quick offline evaluation using leave-one-out:
    hide the last purchase of each user, try to recommend it.
    """
    purchases = interactions[interactions["action"] == "purchase"].copy()
    purchases = purchases.sort_values("timestamp")

    precision_scores, recall_scores, ndcg_scores = [], [], []

    for uid in test_users:
        user_purchases = purchases[purchases["user_id"] == uid]["product_id"].tolist()
        if len(user_purchases) < 2:
            continue

        # Hold out last purchase
        test_item     = user_purchases[-1]
        train_items   = set(user_purchases[:-1])
        relevant_set  = {test_item}

        # Get recommendations
        recs_cf      = cf_model.get_personalized(uid, top_n=k)
        rec_ids      = [r["product_id"] for r in recs_cf]

        precision_scores.append(precision_at_k(rec_ids, relevant_set, k))
        recall_scores.append(recall_at_k(rec_ids, relevant_set, k))
        ndcg_scores.append(ndcg_at_k(rec_ids, relevant_set, k))

    return {
        f"precision@{k}": round(float(np.mean(precision_scores)), 4) if precision_scores else 0,
        f"recall@{k}":    round(float(np.mean(recall_scores)), 4)    if recall_scores else 0,
        f"ndcg@{k}":      round(float(np.mean(ndcg_scores)), 4)      if ndcg_scores else 0,
        "evaluated_users": len(precision_scores),
    }


# ──────────────────────────────────────────────────────────────
#  RESPONSE FORMATTING
# ──────────────────────────────────────────────────────────────

def format_product(row: pd.Series) -> dict:
    """Convert a product DataFrame row to a clean API-ready dict."""
    discount = 0.0
    if row.get("original_price", 0) > 0:
        discount = round(
            (row["original_price"] - row["price"]) / row["original_price"] * 100, 1
        )
    return {
        "product_id":     int(row["product_id"]),
        "name":           str(row.get("name", "")),
        "category":       str(row.get("category", "")),
        "brand":          str(row.get("brand", "")),
        "price":          float(row.get("price", 0)),
        "original_price": float(row.get("original_price", 0)),
        "discount_pct":   discount,
        "rating":         float(row.get("rating", 0)),
        "total_sold":     int(row.get("total_sold", 0)),
    }


def paginate(items: list, page: int = 1, per_page: int = 10) -> dict:
    """Simple pagination helper for list responses."""
    total      = len(items)
    start      = (page - 1) * per_page
    end        = start + per_page
    page_items = items[start:end]
    return {
        "items":       page_items,
        "total":       total,
        "page":        page,
        "per_page":    per_page,
        "total_pages": max(1, -(-total // per_page)),  # ceiling division
        "has_next":    end < total,
        "has_prev":    page > 1,
    }
