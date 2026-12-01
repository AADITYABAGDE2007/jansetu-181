"use client";

import { useEffect, useState } from "react";
import { X, CheckCircle2, Clock, XCircle, Wrench, FileText } from "lucide-react";
import { ClusterStatus, Grievance, RootCauseCluster } from "@/lib/types";

interface ClusterDrawerProps {
  cluster: RootCauseCluster | null;
  grievances: Grievance[];
  accessToken: string | null;
  userEmail: string | null;
  onOpenAuth: () => void;
  onClose: () => void;
  onUpdated: (updatedDashboard: unknown) => void;
}

export function ClusterDrawer({
  cluster,
  grievances,
  accessToken,
  userEmail,
  onOpenAuth,
  onClose,
  onUpdated,
}: ClusterDrawerProps) {
  const [notes, setNotes] = useState(cluster?.officerNotes ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!cluster) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cluster, onClose]);

  if (!cluster) return null;

  const handleDecision = async (status: ClusterStatus) => {
    setSaving(true);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
      }
      const res = await fetch(`/api/clusters/${cluster.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status, officerNotes: notes }),
      });
      const data = await res.json();
      if (res.ok) {
        onUpdated(data.updatedDashboard);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/65 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-2xl overflow-y-auto bg-[#F8FAFC] text-[#0F172A] p-6 sm:p-8 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="text-xs font-semibold text-[#2563EB]">
              Cluster #{cluster.indexCode} · {cluster.district} · {cluster.blockWard}
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight mt-1">
              {cluster.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close workbench"
            className="h-10 w-10 rounded-full border border-black/15 flex items-center justify-center hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-3 gap-3 my-5">
          <div className="rounded-2xl bg-white border border-black/10 p-3.5">
            <div className="text-xs text-black/55">Tickets</div>
            <div className="text-2xl font-extrabold text-[#141210]">{cluster.ticketCount}</div>
          </div>
          <div className="rounded-2xl bg-white border border-black/10 p-3.5">
            <div className="text-xs text-black/55">Repeat Rate</div>
            <div className="text-2xl font-extrabold text-[#B91C1C]">{cluster.repeatRate}%</div>
          </div>
          <div className="rounded-2xl bg-white border border-black/10 p-3.5">
            <div className="text-xs text-black/55">Premature Close</div>
            <div className="text-2xl font-extrabold text-[#D97706]">
              {cluster.prematureClosureRate}%
            </div>
          </div>
        </div>

        {/* Root Cause & Evidence */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-black/10 p-4">
            <div className="text-xs font-bold text-[#7A141D] mb-1.5">
              Root-Cause Summary ({Math.round(cluster.confidence * 100)}% Confidence)
            </div>
            <p className="text-sm text-black/80 leading-relaxed">
              {cluster.rootCauseSummary}
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-black/70 list-disc pl-4">
              {cluster.explainableEvidence.map((ev, i) => (
                <li key={i}>{ev}</li>
              ))}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-black/10 text-xs text-black/60">
              Service Standard: {cluster.serviceStandardRef}
            </div>
          </div>

          {/* Bilingual Evidence */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F5F0E8] p-3.5 border border-black/10">
              <div className="text-xs font-bold text-[#7A141D] mb-1">
                Sample Hindi Voice
              </div>
              <p className="text-xs text-[#141210]">{cluster.sampleHindiText}</p>
            </div>
            <div className="rounded-2xl bg-[#F5F0E8] p-3.5 border border-black/10">
              <div className="text-xs font-bold text-[#7A141D] mb-1">
                English Translation
              </div>
              <p className="text-xs text-[#141210]">{cluster.sampleEnglishText}</p>
            </div>
          </div>

          {/* Linked Ground Tickets (Ticket-Level Evidence) */}
          {(() => {
            const linked = grievances.filter((g) => g.clusterId === cluster.id);
            if (linked.length === 0) return null;
            return (
              <div className="rounded-2xl bg-white border border-black/10 p-4 space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A141D]">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Linked Citizen Tickets ({linked.length})</span>
                </div>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {linked.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl bg-[#FAF7F2] p-2.5 border border-black/5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#141210]">
                          {t.ticketCode}
                        </span>
                        <span className="text-[11px] font-semibold text-[#B91C1C]">
                          {t.status === "closed_premature"
                            ? "Premature Closure Flag"
                            : t.reopenCount > 0
                            ? `Reopened ${t.reopenCount}x`
                            : t.status}
                        </span>
                      </div>
                      <p className="text-black/75">{t.redactedText}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Recommended Preventive Interventions */}
          <div className="rounded-2xl bg-[#0F172A] text-white p-4 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-300">
              <Wrench className="w-3.5 h-3.5" />
              <span>Recommended Preventive Interventions</span>
            </div>
            {cluster.interventions.map((intv) => (
              <div
                key={intv.id}
                className="rounded-xl bg-white/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{intv.title}</div>
                  <div className="text-xs text-white/65 mt-0.5">
                    {intv.actionType} · SLA: {intv.targetSLA} · {intv.serviceStandardRef}
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#F5C518] text-[#141210] px-2.5 py-1 text-xs font-bold">
                  {intv.expectedRepeatDrop}
                </span>
              </div>
            ))}
          </div>

          {/* Officer Feedback Loop */}
          <div className="rounded-2xl bg-white border border-black/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#7A141D]">
                Officer Decision {userEmail ? `· ${userEmail}` : "· Demo Mode"}
              </span>
              {!userEmail && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Sign in as Officer
                </button>
              )}
            </div>

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add field verification note or action-taken reference..."
              className="w-full rounded-xl border border-black/15 bg-[#FAF7F2] p-2.5 text-xs"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                disabled={saving}
                onClick={() => handleDecision("accepted")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] text-white py-2.5 px-3 text-xs font-bold cursor-pointer hover:opacity-90"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Accept
              </button>
              <button
                disabled={saving}
                onClick={() => handleDecision("in_progress")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D97706] text-white py-2.5 px-3 text-xs font-bold cursor-pointer hover:opacity-90"
              >
                <Clock className="w-3.5 h-3.5" /> In Progress
              </button>
              <button
                disabled={saving}
                onClick={() => handleDecision("closed")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#15803D] text-white py-2.5 px-3 text-xs font-bold cursor-pointer hover:opacity-90"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Close Action
              </button>
              <button
                disabled={saving}
                onClick={() => handleDecision("rejected")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-black/10 text-[#141210] py-2.5 px-3 text-xs font-bold cursor-pointer hover:bg-black/20"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
