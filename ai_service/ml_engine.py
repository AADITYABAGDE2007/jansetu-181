"""
JanSetu AI — Python AI/ML Processing Engine
Implements TF-IDF vectorization, Cosine Similarity repeat detection,
DBSCAN spatial-text clustering, and explainable rule-based root-cause synthesis.
"""

from typing import List, Dict, Any
import re
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.cluster import DBSCAN


def normalize_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"\[[^\]]+\]", " ", text)
    text = re.sub(r"[^a-z0-9\u0900-\u097f\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def detect_repeat_matches(
    records: List[Dict[str, Any]],
    very_high: float = 0.90,
    high: float = 0.75,
    possible: float = 0.60,
) -> List[Dict[str, Any]]:
    if len(records) < 2:
        return []

    df = pd.DataFrame(records)
    df["clean_text"] = df["description"].fillna("").apply(normalize_text)

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=1)
    tfidf_matrix = vectorizer.fit_transform(df["clean_text"])
    sim_matrix = cosine_similarity(tfidf_matrix)

    matches: List[Dict[str, Any]] = []
    n = len(df)
    for i in range(n):
        for j in range(i + 1, min(n, i + 40)):
            text_sim = float(sim_matrix[i, j])
            bonus = 0.0
            reasons = []

            if df.iloc[i].get("department") == df.iloc[j].get("department"):
                bonus += 0.14
                reasons.append("Same department")
            if df.iloc[i].get("district") == df.iloc[j].get("district"):
                bonus += 0.10
                reasons.append("Same district")
            if df.iloc[i].get("category") == df.iloc[j].get("category"):
                bonus += 0.10
                reasons.append("Same category")

            combined = min(0.99, round(text_sim * 0.66 + bonus, 2))
            if combined >= possible:
                band = (
                    "very_high"
                    if combined >= very_high
                    else "high"
                    if combined >= high
                    else "possible"
                )
                matches.append(
                    {
                        "source_id": df.iloc[i]["id"],
                        "target_id": df.iloc[j]["id"],
                        "similarity_score": combined,
                        "band": band,
                        "reasons": [f"TF-IDF cosine {round(text_sim * 100)}%"] + reasons,
                    }
                )
    return sorted(matches, key=lambda x: x["similarity_score"], reverse=True)


def cluster_grievances_dbscan(records: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    if len(records) < 3:
        return []

    df = pd.DataFrame(records)
    df["clean_text"] = df["description"].fillna("").apply(normalize_text)

    vectorizer = TfidfVectorizer(max_features=500)
    X = vectorizer.fit_transform(df["clean_text"]).toarray()

    clustering = DBSCAN(eps=0.55, min_samples=2, metric="cosine").fit(X)
    df["cluster_label"] = clustering.labels_

    clusters = []
    for label, group in df[df["cluster_label"] != -1].groupby("cluster_label"):
        dept = str(group["department"].mode().iloc[0])
        dist = str(group["district"].mode().iloc[0])
        cat = str(group["category"].mode().iloc[0])
        clusters.append(
            {
                "cluster_label": int(label),
                "department": dept,
                "district": dist,
                "category": cat,
                "grievance_count": int(len(group)),
                "probable_root_cause": infer_root_cause_rule(dept, cat, len(group)),
            }
        )
    return clusters


def infer_root_cause_rule(department: str, category: str, count: int) -> Dict[str, Any]:
    text = f"{department} {category}".lower()
    if "water" in text or "engineering" in text:
        return {
            "category": "Infrastructure failure",
            "hypothesis": f"Recurring water distribution/valve failure across {count} complaints.",
            "confidence": "High" if count >= 10 else "Medium",
        }
    if "pension" in text or "social" in text:
        return {
            "category": "Fund/payment delay",
            "hypothesis": f"Beneficiary Aadhaar-bank NPCI mapping or PFMS disbursement bottleneck ({count} cases).",
            "confidence": "High" if count >= 10 else "Medium",
        }
    if "energy" in text or "electric" in text:
        return {
            "category": "Poor maintenance",
            "hypothesis": f"Feeder overload or transformer maintenance deficit ({count} cases).",
            "confidence": "Medium",
        }
    return {
        "category": "Administrative delay",
        "hypothesis": f"Process or verification bottleneck in {department} ({count} cases).",
        "confidence": "Medium" if count >= 5 else "Low",
    }
