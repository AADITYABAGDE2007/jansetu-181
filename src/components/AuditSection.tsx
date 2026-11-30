"use client";

import { Lock, ShieldCheck, UserCheck, Eye } from "lucide-react";
import { AuditLogEntry } from "@/lib/types";

const GUARDRAILS = [
  {
    icon: ShieldCheck,
    title: "No Automated Adverse Action",
    desc: "AI outputs are strictly advisory. Zero automated penalties against citizens or officers.",
  },
  {
    icon: Lock,
    title: "Pre-LLM PII Redaction",
    desc: "Names, mobile numbers, Aadhaar IDs, and house numbers are stripped before model inference.",
  },
  {
    icon: UserCheck,
    title: "Human-in-the-Loop Sign-off",
    desc: "Department officers accept, modify, or reject root-cause clusters and interventions.",
  },
  {
    icon: Eye,
    title: "Full Model Auditability",
    desc: "Every classification, duplicate link, and officer decision is logged with confidence & timestamps.",
  },
];

export function AuditSection({ auditLogs }: { auditLogs: AuditLogEntry[] }) {
  return (
    <section id="audit" className="bg-[#7A141D] text-white py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Open Guardrail List (no 4 identical boxes) */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-sm font-semibold text-[#F5C518] mb-2">
                Safety &amp; Transparency
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Built-In Citizen &amp; Officer Safeguards
              </h2>
            </div>

            <div className="space-y-6">
              {GUARDRAILS.map((g) => {
                const Icon = g.icon;
                return (
                  <div key={g.title} className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F5C518]">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {g.title}
                      </h3>
                      <p className="text-sm text-white/75 leading-relaxed mt-0.5">
                        {g.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Clean Governance Audit Feed */}
          <div className="lg:col-span-7 rounded-3xl bg-[#141210] border border-white/15 p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <span className="text-sm font-bold text-[#F5C518]">
                Recent Activity &amp; Officer Decisions
              </span>
              <span className="text-xs text-white/55">
                {auditLogs.length} recorded events
              </span>
            </div>

            <div className="divide-y divide-white/10 max-h-[380px] overflow-y-auto pr-1">
              {auditLogs.slice(0, 10).map((log) => (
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
                      Guardrail: {log.guardrailNote}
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
      </div>
    </section>
  );
}
