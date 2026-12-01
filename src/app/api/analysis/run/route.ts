import { NextRequest, NextResponse } from "next/server";
import { addAuditLog, getPlatformState } from "@/lib/platform-store";
import { classifySimilarityBand, scoreGrievancePair } from "@/lib/similarity-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const state = getPlatformState();

    if (body.thresholds) {
      const { veryHigh, high, possible } = body.thresholds;
      if (
        typeof veryHigh === "number" &&
        typeof high === "number" &&
        typeof possible === "number"
      ) {
        state.thresholds = { veryHigh, high, possible };
      }
    }

    // Optional FastAPI ML microservice call if FASTAPI_URL is set
    const fastApiUrl = process.env.FASTAPI_URL;
    if (fastApiUrl) {
      try {
        const res = await fetch(`${fastApiUrl}/api/analysis/run`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            grievances: state.grievances.slice(0, 120).map((g) => ({
              id: g.id,
              description: g.maskedDescription,
              department: g.department,
              district: g.district,
              category: g.category,
            })),
            very_high_threshold: state.thresholds.veryHigh,
            high_threshold: state.thresholds.high,
            possible_threshold: state.thresholds.possible,
          }),
        });
        if (res.ok) {
          const mlData = await res.json();
          addAuditLog(
            "system@jansetu.demo",
            "Data Analyst",
            "FASTAPI_ML_ANALYSIS_RUN",
            "analysis",
            "ML-BATCH",
            `FastAPI Scikit-Learn analyzed ${mlData.analyzed_count} grievances and found ${mlData.matches_found} similarity pairs.`
          );
          return NextResponse.json({
            engine: "python-fastapi-sklearn",
            thresholds: state.thresholds,
            matchesFound: mlData.matches_found,
            clusters: state.clusters,
            matches: state.similarityMatches,
          });
        }
      } catch {
        // Fall through to local TS TF-IDF engine
      }
    }

    // Local Demo Mode TF-IDF + Cosine Similarity analysis
    const sample = state.grievances.slice(0, 60);
    let newMatches = 0;
    for (let i = 0; i < sample.length; i++) {
      for (let j = i + 1; j < Math.min(sample.length, i + 15); j++) {
        const a = sample[i];
        const b = sample[j];
        const exists = state.similarityMatches.some(
          (m) =>
            (m.sourceId === a.id && m.targetId === b.id) ||
            (m.sourceId === b.id && m.targetId === a.id)
        );
        if (exists) continue;

        const { score, reasons } = scoreGrievancePair(a, b);
        const band = classifySimilarityBand(score, state.thresholds);
        if (band) {
          newMatches++;
          state.similarityMatches.unshift({
            id: `SIM-${Date.now()}-${i}-${j}`,
            sourceId: a.id,
            sourceCode: a.grievanceCode,
            sourceText: a.maskedDescription,
            targetId: b.id,
            targetCode: b.grievanceCode,
            targetText: b.maskedDescription,
            department: a.department,
            district: a.district,
            category: a.category,
            similarityScore: score,
            band,
            reasons,
            analystStatus: "pending",
          });
        }
      }
    }

    addAuditLog(
      "analyst.181@mp.demo.gov.in",
      "Data Analyst",
      "REPEAT_ANALYSIS_RUN",
      "analysis",
      "TF-IDF",
      `Ran TF-IDF cosine similarity (${state.thresholds.possible}–${state.thresholds.veryHigh}); ${newMatches} new candidate matches flagged.`
    );

    return NextResponse.json({
      engine: "local-tfidf-cosine",
      thresholds: state.thresholds,
      newMatches,
      matches: state.similarityMatches,
      clusters: state.clusters,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to run similarity analysis." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { matchId, analystStatus } = body;
    const state = getPlatformState();
    const match = state.similarityMatches.find((m) => m.id === matchId);
    if (!match) {
      return NextResponse.json({ error: "Match not found." }, { status: 404 });
    }
    if (analystStatus === "confirmed" || analystStatus === "rejected") {
      match.analystStatus = analystStatus;
      addAuditLog(
        "analyst.181@mp.demo.gov.in",
        "Data Analyst",
        `SIMILARITY_${analystStatus.toUpperCase()}`,
        "similarity_match",
        match.id,
        `Analyst marked match ${match.sourceCode} ↔ ${match.targetCode} (${match.similarityScore}) as ${analystStatus}.`
      );
    }
    return NextResponse.json({ match, matches: state.similarityMatches });
  } catch {
    return NextResponse.json({ error: "Failed to update match." }, { status: 500 });
  }
}
