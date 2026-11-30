"use client";

import { ArrowRight, Layers, ShieldAlert, CheckCircle2 } from "lucide-react";
import { RootCauseCluster } from "@/lib/types";

interface HeroRadarProps {
  clusters: RootCauseCluster[];
  onInspectCluster: (cluster: RootCauseCluster) => void;
}

export function HeroRadar({ clusters, onInspectCluster }: HeroRadarProps) {
  const spotlight = clusters[0];

  return (
    <section
      id="overview"
      className="relative overflow-hidden bg-gradient-to-br from-[#6D131B] via-[#561414] to-[#2B120C] text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white/90">
              <span className="h-2 w-2 rounded-full bg-[#F5C518]" />
              <span>MP Public Service Management · CM Helpline 181</span>
            </div>

            <h1 className="font-extrabold tracking-tight leading-[1.03] text-4xl sm:text-5xl xl:text-[62px]">
              <span className="block text-white">Stop Repeat</span>
              <span className="block text-[#F5C518]">Complaints.</span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-white/80 leading-relaxed">
              An analytics &amp; preventive intelligence layer that turns thousands of
              isolated <strong className="text-white">Hindi, English &amp; Hinglish</strong>{" "}
              grievances into clear root-cause clusters, flags premature closures,
              and guides department officers to permanent fixes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#clusters"
                className="inline-flex items-center gap-2 rounded-full bg-[#F5C518] hover:bg-[#ffd43b] text-[#141210] px-6 py-3.5 text-sm font-bold transition-colors"
              >
                Explore Root Causes
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#intake"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 hover:border-white text-white px-6 py-3.5 text-sm font-semibold transition-colors"
              >
                Analyze Complaints
              </a>
            </div>
          </div>

          {/* Right Column: Spotlight Card */}
          <div className="lg:col-span-6">
            {spotlight && (
              <div className="rounded-3xl bg-[#FAF7F2] text-[#141210] p-6 sm:p-8 shadow-2xl border border-white/20 space-y-6">
                <div className="flex items-start justify-between gap-3 border-b border-black/10 pb-4">
                  <div>
                    <div className="text-xs font-semibold text-[#7A141D]">
                      Live Root-Cause Spotlight · {spotlight.district}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141210] mt-1 leading-tight">
                      {spotlight.title}
                    </h2>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#B91C1C] text-white px-3 py-1 text-xs font-bold">
                    {spotlight.trendDelta}
                  </span>
                </div>

                {/* Before vs After comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-4 border border-black/10 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-black/60">
                      <Layers className="w-3.5 h-3.5 text-[#B91C1C]" />
                      <span>Traditional Ticket View</span>
                    </div>
                    <div className="text-2xl font-extrabold text-[#141210]">
                      {spotlight.ticketCount} Separate Tickets
                    </div>
                    <p className="text-xs text-black/65 leading-relaxed">
                      Closed individually without fixing the Zone-4 main valve.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#141210] text-white p-4 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5C518]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>JanSetu Root-Cause View</span>
                    </div>
                    <div className="text-2xl font-extrabold text-[#F5C518]">
                      1 Preventive Fix
                    </div>
                    <p className="text-xs text-white/75 leading-relaxed">
                      {spotlight.interventions[0]?.title ??
                        "Replace sluice valve & mandate pressure photo proof."}
                    </p>
                  </div>
                </div>

                {/* Clean 3-Stat Row */}
                <div className="grid grid-cols-3 gap-4 pt-2 border-t border-black/10">
                  <div>
                    <div className="text-xs text-black/55">Repeat Rate</div>
                    <div className="text-2xl font-extrabold text-[#B91C1C]">
                      {spotlight.repeatRate}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-black/55">Premature Closures</div>
                    <div className="text-2xl font-extrabold text-[#D97706]">
                      {spotlight.prematureClosureRate}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-black/55">Projected Drop</div>
                    <div className="text-2xl font-extrabold text-[#15803D]">
                      {spotlight.interventions[0]?.expectedRepeatDrop.split(" ")[0] ?? "-70%"}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onInspectCluster(spotlight)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A141D] hover:bg-[#5E0F16] text-white py-3.5 px-4 text-sm font-bold transition-colors cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 text-[#F5C518]" />
                  Open Officer Workbench for Cluster #{spotlight.indexCode}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Alert Ticker */}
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
