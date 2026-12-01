"use client";

import { ArrowRight, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { RootCauseCluster } from "@/lib/types";

interface HeroRadarProps {
  clusters: RootCauseCluster[];
  onInspectCluster: (cluster: RootCauseCluster) => void;
}

export function HeroRadar({ clusters, onInspectCluster }: HeroRadarProps) {
  const urgentQueue = clusters
    .filter((c) => c.status === "open" || c.status === "in_progress")
    .slice(0, 3);
  const criticalCount = clusters.filter((c) => c.severity === "critical").length;
  const openCount = clusters.filter((c) => c.status === "open").length;

  return (
    <section
      id="overview"
      className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1E3A8A] text-white border-b border-slate-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Operational Summary */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-medium text-blue-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Public Service Management · CM Helpline 181</span>
            </div>

            <h1 className="font-extrabold tracking-tight leading-[1.06] text-3xl sm:text-5xl">
              Active Grievance
              <span className="block text-blue-300">Root-Cause Command</span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
              <strong className="text-white">{criticalCount} critical</strong>{" "}
              service-delivery bottlenecks and{" "}
              <strong className="text-white">{openCount} clusters</strong>{" "}
              currently awaiting officer intervention across Indore, Bhopal,
              Jabalpur, Gwalior, and Rewa.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#clusters"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white px-5 py-3 text-sm font-semibold transition-colors shadow-sm"
              >
                Review All Clusters
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#intake"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-5 py-3 text-sm font-semibold transition-colors"
              >
                + Log or Import Grievances
              </a>
            </div>
          </div>

          {/* Right Column: Live Officer Action Queue */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white text-[#0F172A] p-6 shadow-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#2563EB]">
                    Priority Action Queue
                  </div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Clusters Requiring Immediate Review
                  </h2>
                </div>
                <span className="rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 text-xs font-bold">
                  {urgentQueue.length} Urgent
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {urgentQueue.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onInspectCluster(item)}
                    className="w-full py-3.5 px-2.5 -mx-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        {item.severity === "critical" ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        )}
                        <span className="font-semibold text-[#1E3A8A]">
                          {item.district} · {item.department}
                        </span>
                      </div>
                      <div className="text-sm sm:text-base font-bold text-[#0F172A] truncate group-hover:text-[#2563EB]">
                        #{item.indexCode} {item.title}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        Suggested fix: {item.interventions[0]?.title}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="text-sm font-bold text-rose-600">
                        {item.repeatRate}% repeat
                      </div>
                      <div className="text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1 mt-0.5">
                        Review <ArrowRight className="w-3 h-3" />
                      </div>
                    </div>
                  </button>
                ))}

                {urgentQueue.length === 0 && (
                  <div className="py-8 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                    <div className="text-sm font-bold text-[#0F172A]">
                      All priority clusters reviewed
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
