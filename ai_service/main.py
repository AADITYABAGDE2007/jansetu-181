"""
JanSetu AI — FastAPI Microservice for Grievance Root-Cause & Repeat Detection
"""

from typing import List, Optional
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from ml_engine import detect_repeat_matches, cluster_grievances_dbscan

app = FastAPI(
    title="JanSetu AI ML Service",
    description="TF-IDF, Cosine Similarity, DBSCAN clustering & explainable root-cause inference",
    version="1.0.0",
)


class GrievanceInput(BaseModel):
    id: str
    description: str = Field(..., min_length=5)
    department: str
    district: str
    category: str


class AnalysisRequest(BaseModel):
    grievances: List[GrievanceInput]
    very_high_threshold: float = 0.90
    high_threshold: float = 0.75
    possible_threshold: float = 0.60


@app.get("/health")
def health():
    return {"status": "ok", "engine": "scikit-learn-tfidf-dbscan"}


@app.post("/api/analysis/run")
def run_analysis(req: AnalysisRequest):
    if not req.grievances:
        raise HTTPException(status_code=400, detail="No grievances supplied.")
    records = [g.model_dump() for g in req.grievances]
    matches = detect_repeat_matches(
        records,
        very_high=req.very_high_threshold,
        high=req.high_threshold,
        possible=req.possible_threshold,
    )
    clusters = cluster_grievances_dbscan(records)
    return {
        "analyzed_count": len(records),
        "matches_found": len(matches),
        "matches": matches[:50],
        "clusters": clusters,
    }
