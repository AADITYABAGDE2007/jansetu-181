"use client";

import { useState } from "react";
import { AlertTriangle, TrendingDown, ArrowRight } from "lucide-react";
import { RootCauseCluster } from "@/lib/types";

interface TrendAlertsSectionProps {
  clusters: RootCauseCluster[];
  onInspectCluster: (cluster: RootCauseCluster) => void;
}

const WEEKLY_TREND = [
  { week: "Wk 1", total: 142, repeats: 88 },
  { week: "Wk 2", total: 168, repeats: 102 },
  { week: "Wk 3", total: 195, repeats: 118 },
  { week: "Wk 4", total: 210, repeats: 112 },
  { week: "Wk 5", total: 184, repeats: 76 },
  { week: "Wk 6", total: 152, repeats: 48 },
];

export function TrendAlertsSection({
  clusters,
  onInspectCluster,
}: TrendAlertsSectionProps) {
  const [hoveredCluster, setHoveredCluster] = useState<string | null>(null);
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);

  const emergingAlerts = clusters.filter((c) => c.status !== "closed").slice(0, 3);

  const chartData = clusters.slice(0, 6).map((c) => ({
    id: c.id,
    label: `${c.district.slice(0, 3)} #${c.indexCode}`,
    beforeRepeat: c.repeatRate,
    projectedAfter: Math.max(8, Math.round(c.repeatRate * 0.35)),
    closed: c.status === "closed",
  }));

  const W = 480;
  const H = 170;
  const PAD_X = 28;
  const PAD_Y = 20;
  const maxVal = 240;

  const toX = (idx: number) =>
    PAD_X + (idx * (W - PAD_X * 2)) / (WEEKLY_TREND.length - 1);
  const toY = (val: number) => H - PAD_Y - (val / maxVal) * (H - PAD_Y * 2);

  const totalPath = WEEKLY_TREND.map(
    (d, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(d.total)}`
  ).join(" ");
  const repeatPath = WEEKLY_TREND.map(
    (d, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(d.repeats)}`
  ).join(" ");
  const repeatArea = `${repeatPath} L ${toX(WEEKLY_TREND.length - 1)} ${
    H - PAD_Y
  } L ${toX(0)} ${H - PAD_Y} Z`;

  return (
    <section
      id="alerts"
      className="bg-[#F8FAFC] py-16 px-4 sm:px-8 border-b border-slate-200"
    >
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Live Emerging Spike Alerts */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] mb-1">
                Early Warning System
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Active Emerging Issue Alerts
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Clusters with rising reopen velocity or premature closures that
                need immediate officer review.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 bg-white rounded-2xl px-4">
              {emergingAlerts.map((alert) => (
                <div
                  key={alert.id}
                  onClick={() => onInspectCluster(alert)}
                  className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50 px-2 -mx-2 rounded-xl transition-colors cursor-pointer group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      <span className="font-bold text-rose-600">
                        {alert.trendDelta}
                      </span>
                      <span className="text-slate-500">
                        · {alert.district} ({alert.blockWard})
                      </span>
                    </div>
                    <div className="text-base font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                      {alert.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {alert.prematureClosureRate}% premature closures ·{" "}
                      {alert.ticketCount} linked tickets
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#2563EB] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              ))}
            </div>
          </div>

          {/* Right: 6-Week Trend Line & Area Chart */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <TrendingDown className="w-4 h-4" />
                  <span>6-Week Pilot Trajectory</span>
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mt-0.5">
                  Total vs. Repeat Complaints
                </h3>
              </div>
              {hoveredWeek !== null && (
                <div className="rounded-lg bg-[#0F172A] text-white px-3 py-1.5 text-xs font-semibold">
                  {WEEKLY_TREND[hoveredWeek].week}:{" "}
                  {WEEKLY_TREND[hoveredWeek].total} total ·{" "}
                  <span className="text-blue-300">
                    {WEEKLY_TREND[hoveredWeek].repeats} repeats
                  </span>
                </div>
              )}
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
              <defs>
                <linearGradient id="repeatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[60, 120, 180, 240].map((v) => (
                <g key={v}>
                  <line
                    x1={PAD_X}
                    y1={toY(v)}
                    x2={W - PAD_X}
                    y2={toY(v)}
                    stroke="rgba(15,23,42,0.08)"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={4}
                    y={toY(v) + 4}
                    fontSize="10"
                    fill="rgba(15,23,42,0.45)"
                  >
                    {v}
                  </text>
                </g>
              ))}

              <path d={repeatArea} fill="url(#repeatGrad)" />
              <path
                d={totalPath}
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d={repeatPath}
                fill="none"
                stroke="#2563EB"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {WEEKLY_TREND.map((d, i) => (
                <g
                  key={d.week}
                  onMouseEnter={() => setHoveredWeek(i)}
                  onMouseLeave={() => setHoveredWeek(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={toX(i)}
                    cy={toY(d.total)}
                    r={hoveredWeek === i ? 6 : 4}
                    fill="#0F172A"
                  />
                  <circle
                    cx={toX(i)}
                    cy={toY(d.repeats)}
                    r={hoveredWeek === i ? 7 : 5}
                    fill="#FFFFFF"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <text
                    x={toX(i)}
                    y={H - 2}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="rgba(15,23,42,0.65)"
                  >
                    {d.week}
                  </text>
                </g>
              ))}
            </svg>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" />
                Total Complaints
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                Repeat Complaints (Dropping after interventions)
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Row: Grouped Bar Chart */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[#0F172A]">
                Cluster-Wise Repeat Rate: Current vs. Post-Fix
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparing current repeat complaint rate with projected post-intervention rate.
              </p>
            </div>
            <div className="flex items-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-[#1E3A8A]" />
                Current Repeat %
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-emerald-600" />
                Post-Intervention %
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-end pt-2">
            {chartData.map((row) => {
              const isHover = hoveredCluster === row.id;
              return (
                <div
                  key={row.id}
                  onMouseEnter={() => setHoveredCluster(row.id)}
                  onMouseLeave={() => setHoveredCluster(null)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 transition-shadow hover:shadow-sm"
                >
                  <div className="text-xs font-bold text-[#0F172A]">
                    {row.beforeRepeat}% →{" "}
                    <span className="text-emerald-700">{row.projectedAfter}%</span>
                  </div>
                  <div className="h-32 flex items-end gap-2 w-full justify-center">
                    <div
                      className="w-6 rounded-t-md bg-[#1E3A8A] transition-all"
                      style={{
                        height: `${Math.max(14, row.beforeRepeat * 1.15)}px`,
                        opacity: isHover ? 1 : 0.88,
                      }}
                    />
                    <div
                      className="w-6 rounded-t-md bg-emerald-600 transition-all"
                      style={{
                        height: `${Math.max(10, row.projectedAfter * 1.15)}px`,
                      }}
                    />
                  </div>
                  <div className="text-xs font-bold text-slate-700 text-center">
                    {row.label}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {row.closed ? "Closed" : "Projected"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
