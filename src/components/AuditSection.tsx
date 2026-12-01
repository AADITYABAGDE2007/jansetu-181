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
    <section id="audit" className="bg-[#7A141D] text-white py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-[#F5C518] mb-1.5">
              Compliance &amp; Traceability
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Governance Audit Log
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 border border-white/15 px-3.5 py-1.5">
              <Lock className="w-3.5 h-3.5 text-[#F5C518]" />
              PII Redacted Pre-AI
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 border border-white/15 px-3.5 py-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#F5C518]" />
              Officer Sign-Off Required
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 border border-white/15 px-3.5 py-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F5C518]" />
              Advisory Only
            </span>
          </div>
        </div>

        {/* Filterable Audit Feed */}
        <div className="rounded-3xl bg-[#141210] border border-white/15 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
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
                      ? "bg-[#F5C518] text-[#141210]"
                      : "bg-white/10 text-white/75 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-white/55">
              {visibleLogs.length} event(s)
            </span>
          </div>

          <div className="divide-y divide-white/10 max-h-[380px] overflow-y-auto pr-1">
            {visibleLogs.slice(0, 15).map((log) => (
              <div
                key={log.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F5C518] text-[#141210] px-2.5 py-0.5 text-[10px] font-bold">
                      {log.actor}
                    </span>
                    <span className="text-xs font-bold text-white">
                      {log.action}
                    </span>
                    <span className="text-xs text-white/55">
                      · {log.targetId}
                    </span>
                  </div>
                  <p className="text-xs text-white/80">{log.details}</p>
                  <p className="text-[11px] text-white/50">
                    {log.guardrailNote}
                  </p>
                </div>
                <div className="text-xs text-white/45 shrink-0">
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
