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
    <section className="bg-[#F5F0E8] border-b border-black/10 py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-y-8 md:divide-x md:divide-black/10">
          {stats.map((item, idx) => (
            <div
              key={item.label}
              className={idx === 0 ? "md:pr-6" : "md:px-6"}
            >
              <div className="text-sm font-semibold text-[#7A141D]">
                {item.label}
              </div>
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#141210] mt-1.5">
                {item.value}
              </div>
              <div className="text-xs sm:text-sm text-black/60 mt-1.5">
                {item.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
