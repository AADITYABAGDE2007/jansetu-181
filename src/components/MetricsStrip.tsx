"use client";

import { PilotMetrics } from "@/lib/types";

export function MetricsStrip({ metrics }: { metrics: PilotMetrics }) {
  const stats = [
    {
      label: "AI Accuracy (F1)",
      value: metrics.classificationF1.toFixed(2),
      sub: "Hindi, English & Hinglish",
    },
    {
      label: "Officer Approval Rate",
      value: `${metrics.reviewAcceptanceRate}%`,
      sub: "Root causes verified",
    },
    {
      label: "Repeat Complaint Rate",
      value: `${metrics.repeatComplaintRate}%`,
      sub: `${metrics.duplicatesMerged} similar cases linked`,
    },
    {
      label: "Early Warning Speed",
      value: `${metrics.avgTimeToDetectHours}h`,
      sub: "Average spike detection",
    },
    {
      label: "Fixes Completed",
      value: `${metrics.actionClosureRate}%`,
      sub: `${metrics.piiFieldsRedacted} personal details hidden`,
    },
  ];

  return (
    <section className="bg-white border-b border-slate-200 py-8 px-4 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-y-6 md:divide-x md:divide-slate-200">
          {stats.map((item, idx) => (
            <div
              key={item.label}
              className={idx === 0 ? "md:pr-6" : "md:px-6"}
            >
              <div className="text-xs font-semibold text-[#1E3A8A]">
                {item.label}
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] mt-1">
                {item.value}
              </div>
              <div className="text-xs text-slate-500 mt-1">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
