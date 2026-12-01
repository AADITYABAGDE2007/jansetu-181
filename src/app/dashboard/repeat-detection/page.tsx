"use client";

import { useEffect, useState } from "react";
import { Play, CheckCircle2, XCircle, Sliders } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SimilarityMatch, SimilarityThresholds } from "@/lib/domain-types";

export default function RepeatDetectionPage() {
  const [matches, setMatches] = useState<SimilarityMatch[]>([]);
  const [thresholds, setThresholds] = useState<SimilarityThresholds>({
    veryHigh: 0.9,
    high: 0.75,
    possible: 0.6,
  });
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/clusters")
      .then((r) => r.json())
      .then((d) => {
        setMatches(d.matches ?? []);
        if (d.thresholds) setThresholds(d.thresholds);
      });
  }, []);

  const runAnalysis = async () => {
    setRunning(true);
    setMessage(null);
    const res = await fetch("/api/analysis/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ thresholds }),
    });
    const d = await res.json();
    setMatches(d.matches ?? []);
    setMessage(
      `Analysis complete (${d.engine}). Flagged ${d.newMatches ?? 0} new candidate pairs. Complaints are never auto-merged.`
    );
    setRunning(false);
  };

  const reviewMatch = async (matchId: string, analystStatus: "confirmed" | "rejected") => {
    const res = await fetch("/api/analysis/run", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId, analystStatus }),
    });
    const d = await res.json();
    if (d.matches) setMatches(d.matches);
  };

  return (
    <AppShell
      title="Repeat Grievance Detection Engine"
      subtitle="TF-IDF + Cosine Similarity + Spatial-Temporal matching (Analysts confirm/reject; never auto-merged)"
    >
      <div className="space-y-6">
        {/* Threshold Configuration */}
        <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <Sliders className="w-4 h-4 text-[#2563EB]" />
              <span>Configurable Similarity Thresholds</span>
            </div>
            <button
              onClick={runAnalysis}
              disabled={running}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {running ? "Running TF-IDF Engine..." : "Run Similarity Analysis"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <label className="font-semibold text-slate-700 block mb-1">
                Very High Similarity (0.90–1.00): {thresholds.veryHigh.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.85"
                max="0.98"
                step="0.01"
                value={thresholds.veryHigh}
                onChange={(e) =>
                  setThresholds({ ...thresholds, veryHigh: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <label className="font-semibold text-slate-700 block mb-1">
                High Similarity (0.75–0.89): {thresholds.high.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.70"
                max="0.88"
                step="0.01"
                value={thresholds.high}
                onChange={(e) =>
                  setThresholds({ ...thresholds, high: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <label className="font-semibold text-slate-700 block mb-1">
                Possible Similarity (0.60–0.74): {thresholds.possible.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.50"
                max="0.72"
                step="0.01"
                value={thresholds.possible}
                onChange={(e) =>
                  setThresholds({ ...thresholds, possible: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>
          </div>

          {message && (
            <div className="rounded-lg bg-teal-50 border border-teal-200 px-3.5 py-2 text-xs text-teal-800">
              {message}
            </div>
          )}
        </div>

        {/* Candidate Matches */}
        <div className="space-y-3">
          {matches.slice(0, 20).map((m) => (
            <div
              key={m.id}
              className="rounded-xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200 px-2.5 py-0.5 font-bold">
                    Score: {m.similarityScore.toFixed(2)} · {m.band}
                  </span>
                  <span className="text-slate-500">
                    {m.district} · {m.department} · {m.category}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {m.analystStatus === "pending" ? (
                    <>
                      <button
                        onClick={() => reviewMatch(m.id, "confirmed")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Match
                      </button>
                      <button
                        onClick={() => reviewMatch(m.id, "rejected")}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className={`text-xs font-bold uppercase ${
                        m.analystStatus === "confirmed"
                          ? "text-emerald-700"
                          : "text-slate-400"
                      }`}
                    >
                      {m.analystStatus}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <div className="font-bold text-[#0F172A] mb-1">
                    {m.sourceCode}
                  </div>
                  <p className="text-slate-700">{m.sourceText}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <div className="font-bold text-[#0F172A] mb-1">
                    {m.targetCode}
                  </div>
                  <p className="text-slate-700">{m.targetText}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {m.reasons.map((r, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
