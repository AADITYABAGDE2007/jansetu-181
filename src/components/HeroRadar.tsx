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
      className="relative overflow-hidden bg-gradient-to-br from-[#6D131B] via-[#561414] to-[#2B120C] text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Operational Status & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white/90">
              <span className="h-2 w-2 rounded-full bg-[#F5C518]" />
              <span>CM Helpline 181 · Officer Command Center</span>
            </div>

            <h1 className="font-extrabold tracking-tight leading-[1.04] text-4xl sm:text-5xl xl:text-[58px]">
              <span className="block text-white">Active Grievance</span>
              <span className="block text-[#F5C518]">Root Causes.</span>
            </h1>

            <p className="max-w-xl text-base text-white/80 leading-relaxed">
              <strong className="text-white">{criticalCount} critical</strong>{" "}
              service-delivery bottlenecks and{" "}
              <strong className="text-white">{openCount} clusters</strong>{" "}
              awaiting officer action across Indore, Bhopal, Jabalpur, Gwalior,
              and Rewa.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#clusters"
                className="inline-flex items-center gap-2 rounded-full bg-[#F5C518] hover:bg-[#ffd43b] text-[#141210] px-6 py-3.5 text-sm font-bold transition-colors"
              >
                Review All Clusters
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#intake"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 hover:border-white text-white px-6 py-3.5 text-sm font-semibold transition-colors"
              >
                + Log or Import Grievances
              </a>
            </div>
          </div>

          {/* Right Column: Live Officer Action Queue */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#FAF7F2] text-[#141210] p-6 sm:p-7 shadow-2xl border border-white/20 space-y-4">
              <div className="flex items-center justify-between border-b border-black/10 pb-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#7A141D]">
                    Priority Action Queue
                  </div>
                  <h2 className="text-xl font-bold text-[#141210]">
                    Clusters Requiring Immediate Intervention
                  </h2>
                </div>
                <span className="rounded-full bg-[#B91C1C] text-white px-3 py-1 text-xs font-bold">
                  {urgentQueue.length} Urgent
                </span>
              </div>

              <div className="divide-y divide-black/10">
                {urgentQueue.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onInspectCluster(item)}
                    className="w-full py-3.5 px-2 -mx-2 rounded-xl hover:bg-white flex items-center justify-between gap-4 text-left transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        {item.severity === "critical" ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-[#B91C1C] shrink-0" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                        )}
                        <span className="font-bold text-[#7A141D]">
                          {item.district} · {item.department}
                        </span>
                      </div>
                      <div className="text-sm sm:text-base font-bold text-[#141210] truncate group-hover:text-[#7A141D]">
                        #{item.indexCode} {item.title}
                      </div>
                      <div className="text-xs text-black/60 truncate">
                        Fix: {item.interventions[0]?.title}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="text-sm font-extrabold text-[#B91C1C]">
                        {item.repeatRate}% repeat
                      </div>
                      <div className="text-xs font-semibold text-[#7A141D] inline-flex items-center gap-1 mt-0.5">
                        Act <ArrowRight className="w-3 h-3" />
                      </div>
                    </div>
                  </button>
                ))}

                {urgentQueue.length === 0 && (
                  <div className="py-8 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto" />
                    <div className="text-sm font-bold text-[#141210]">
                      All priority clusters reviewed
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Live Alert Ticker */}
      <div className="border-t border-white/10 bg-[#4A0E13] py-2.5 overflow-hidden">
        <div className="animate-marquee text-xs font-medium text-white/90">
          {[...clusters, ...clusters].map((c, i) => (
            <span key={`${c.id}-${i}`} className="inline-flex items-center gap-3 mx-5">
              <span className="text-[#F5C518]">●</span>
              <span>
                {c.district}: {c.title} ({c.repeatRate}% repeat)
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
