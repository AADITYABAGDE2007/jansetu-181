"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Edit3, XCircle, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RootCauseFinding } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";

export default function RootCausesPage() {
  const { user, accessToken } = useDemoSession();
  const [items, setItems] = useState<RootCauseFinding[]>([]);
  const [selected, setSelected] = useState<RootCauseFinding | null>(null);
  const [notes, setNotes] = useState("");
  const [modifiedText, setModifiedText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/root-causes")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.rootCauses ?? []);
        if (d.rootCauses?.[0]) {
          setSelected(d.rootCauses[0]);
          setModifiedText(d.rootCauses[0].probableRootCause);
        }
      });
  }, []);

  const handleVerify = async (
    status: RootCauseFinding["verificationStatus"]
  ) => {
    if (!selected) return;
    setSaving(true);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;
    const res = await fetch(`/api/root-causes/${selected.id}/verify`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        status,
        officerNotes: notes,
        actorEmail: user?.email ?? "officer@mp.demo.gov.in",
        modifiedCause: status === "modified" ? modifiedText : undefined,
      }),
    });
    const d = await res.json();
    if (d.rootCause) {
      setItems((prev) =>
        prev.map((r) => (r.id === d.rootCause.id ? d.rootCause : r))
      );
      setSelected(d.rootCause);
    }
    setSaving(false);
  };

  return (
    <AppShell
      title="Root-Cause Intelligence"
      subtitle="Explainable root-cause hypotheses with alternative explanations, missing evidence & officer verification"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {items.map((rc) => (
            <button
              key={rc.id}
              onClick={() => {
                setSelected(rc);
                setModifiedText(rc.probableRootCause);
                setNotes(rc.officerNotes ?? "");
              }}
              className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                selected?.id === rc.id
                  ? "bg-white border-[#2563EB] ring-2 ring-blue-100 shadow-sm"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs mb-1">
                <span className="font-bold text-[#1E3A8A]">
                  {rc.clusterCode} · {rc.rootCauseCategory}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    rc.confidenceLevel === "High"
                      ? "bg-emerald-50 text-emerald-700"
                      : rc.confidenceLevel === "Medium"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {rc.confidenceLevel} Confidence
                </span>
              </div>
              <div className="text-sm font-bold text-[#0F172A] line-clamp-2">
                {rc.probableRootCause}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
                <span>
                  {rc.district} · {rc.department}
                </span>
                <span className="font-semibold uppercase text-[10px]">
                  {rc.verificationStatus}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Right Detailed Evidence & Verification */}
        <div className="lg:col-span-7">
          {selected && (
            <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-semibold text-[#2563EB]">
                    {selected.clusterCode} · {selected.department} · {selected.district}
                  </div>
                  <h2 className="text-lg font-bold text-[#0F172A] mt-0.5">
                    {selected.rootCauseCategory} ({selected.relatedGrievanceCount} related grievances)
                  </h2>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700">
                  Status: {selected.verificationStatus}
                </span>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Advisory Hypothesis Only — Do not treat unverified AI root
                  causes as proven causation without field verification.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  1. Probable Root Cause (Editable by Officer)
                </label>
                <textarea
                  rows={2}
                  value={modifiedText}
                  onChange={(e) => setModifiedText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
                  <div className="font-bold text-[#0F172A]">
                    2. Supporting Evidence
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {selected.supportingEvidence.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
                  <div className="font-bold text-[#0F172A]">
                    3. Affected Locations
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {selected.affectedLocations.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
                  <div className="font-bold text-[#0F172A]">
                    4. Alternative Explanations
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {selected.alternativeExplanations.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
                  <div className="font-bold text-[#0F172A]">
                    5. Missing Evidence
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {selected.missingEvidence.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-xs space-y-1.5">
                <div className="font-bold text-[#1E3A8A]">
                  6. Recommended Verification Steps
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-800">
                  {selected.verificationSteps.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              </div>

              {/* Officer Decision Recording */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  Officer Verification Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter field verification findings or reason..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={saving}
                    onClick={() => handleVerify("verified")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verify Root Cause
                  </button>
                  <button
                    disabled={saving}
                    onClick={() => handleVerify("modified")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Save Modified Cause
                  </button>
                  <button
                    disabled={saving}
                    onClick={() => handleVerify("rejected")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
