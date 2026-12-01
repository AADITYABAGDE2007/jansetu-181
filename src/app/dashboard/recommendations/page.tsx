"use client";

import { useEffect, useState } from "react";
import { Plus, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MP_DEPARTMENTS, PreventiveRecommendation } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";

export default function RecommendationsPage() {
  const { user } = useDemoSession();
  const [items, setItems] = useState<PreventiveRecommendation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState<string>(MP_DEPARTMENTS[0]);
  const [affectedArea, setAffectedArea] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/recommendations")
      .then((r) => r.json())
      .then((d) => setItems(d.recommendations ?? []));
  }, []);

  const convertToAction = async (rec: PreventiveRecommendation) => {
    const res = await fetch("/api/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recommendationId: rec.id,
        assignedTeam: `${rec.responsibleRole} · Field Team`,
        deadline: rec.suggestedDeadline,
        actorEmail: user?.email ?? "officer@mp.demo.gov.in",
      }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((r) =>
          r.id === rec.id ? { ...r, status: "converted_to_action" } : r
        )
      );
      setMessage(`Created preventive action for "${rec.title}".`);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, department, affectedArea }),
    });
    const d = await res.json();
    if (d.recommendation) {
      setItems((prev) => [d.recommendation, ...prev]);
      setTitle("");
      setAffectedArea("");
      setShowForm(false);
    }
  };

  return (
    <AppShell
      title="Preventive Recommendation Engine"
      subtitle="Explainable, prioritized interventions mapped to responsible officer roles & verification methods"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {message ? (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs text-emerald-800">
              {message}
            </div>
          ) : (
            <div className="text-xs text-slate-600">
              Prioritized by affected citizens, repeat frequency, severity &amp; evidence confidence.
            </div>
          )}
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Custom Recommendation
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleAdd}
            className="rounded-xl bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Recommendation title..."
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            >
              {MP_DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                required
                value={affectedArea}
                onChange={(e) => setAffectedArea(e.target.value)}
                placeholder="Affected area (e.g. Sehore)"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((rec) => (
            <div
              key={rec.id}
              className="rounded-xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1E3A8A]">
                    {rec.department} · Priority Score {rec.priorityScore}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                    {rec.priority}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">{rec.title}</h3>
                <p className="text-xs text-slate-600">{rec.relatedRootCause}</p>
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 block">Responsible Role</span>
                    <span className="font-semibold">{rec.responsibleRole}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Affected Area</span>
                    <span className="font-semibold">{rec.affectedArea}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Expected Outcome</span>
                    <span className="font-semibold text-emerald-700">{rec.expectedOutcome}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Verification Method</span>
                    <span className="font-semibold">{rec.verificationMethod}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Due: {rec.suggestedDeadline}
                </span>
                {rec.status === "converted_to_action" ? (
                  <span className="text-xs font-bold text-emerald-700">
                    Assigned to Action Tracker
                  </span>
                ) : (
                  <button
                    onClick={() => convertToAction(rec)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Assign Action <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
