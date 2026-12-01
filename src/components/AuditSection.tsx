"use client";

import { useState } from "react";
import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { AuditLogEntry } from "@/lib/types";

export function AuditSection({ auditLogs }: { auditLogs: AuditLogEntry[] }) {
  const [filter, setFilter] = useState<
    "ALL" | "PII_SHIELD" | "AI_PIPELINE" | "OFFICER_REVIEW"
  >("ALL");

  const visibleLogs =
    filter === "ALL"
      ? auditLogs
      : auditLogs.filter((l) => l.actor === filter);

  return (
    <section
      id="audit"
      className="bg-white py-16 px-4 sm:px-8 border-b border-slate-200"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] mb-1">
              Compliance &amp; Traceability
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Governance Audit Log
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 font-medium">
              <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
              PII Redacted Pre-AI
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 font-medium">
              <UserCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Officer Sign-Off Required
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Advisory Only
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "ALL", label: "All Events" },
                  { id: "OFFICER_REVIEW", label: "Officer Decisions" },
                  { id: "AI_PIPELINE", label: "Cluster Matches" },
                  { id: "PII_SHIELD", label: "Privacy Redactions" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    filter === tab.id
                      ? "bg-[#0F172A] text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">
              {visibleLogs.length} event(s)
            </span>
          </div>

          <div className="divide-y divide-slate-200 max-h-[360px] overflow-y-auto pr-1">
            {visibleLogs.slice(0, 15).map((log) => (
              <div
                key={log.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-blue-50 text-[#1E3A8A] border border-blue-200 px-2 py-0.5 text-[10px] font-bold">
                      {log.actor}
                    </span>
                    <span className="text-xs font-bold text-[#0F172A]">
                      {log.action}
                    </span>
                    <span className="text-xs text-slate-500">
                      · {log.targetId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{log.details}</p>
                  <p className="text-[11px] text-slate-500">
                    {log.guardrailNote}
                  </p>
                </div>
                <div className="text-xs text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
