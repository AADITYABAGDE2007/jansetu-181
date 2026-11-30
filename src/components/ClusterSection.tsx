"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Clock, AlertOctagon, XCircle } from "lucide-react";
import { Department, DistrictName, RootCauseCluster } from "@/lib/types";

interface ClusterSectionProps {
  clusters: RootCauseCluster[];
  selectedDistrict: DistrictName | "ALL";
  onSelectDistrict: (d: DistrictName | "ALL") => void;
  onInspectCluster: (cluster: RootCauseCluster) => void;
}

const DEPARTMENTS: Array<Department | "ALL"> = [
  "ALL",
  "PHE / Water Supply",
  "Energy / DISCOM",
  "Urban / Municipal",
  "Food & Civil Supplies",
  "Revenue & Land",
];

const SEVERITY_STYLE: Record<string, { dot: string; text: string; label: string }> = {
  critical: { dot: "bg-[#B91C1C]", text: "text-[#B91C1C]", label: "Critical" },
  high: { dot: "bg-[#D97706]", text: "text-[#D97706]", label: "High Repeat" },
  moderate: { dot: "bg-[#15803D]", text: "text-[#15803D]", label: "Moderate" },
};

const STATUS_BADGE: Record<
  string,
  { text: string; icon: typeof CheckCircle2; cls: string }
> = {
  open: { text: "Awaiting Review", icon: AlertOctagon, cls: "text-[#B91C1C]" },
  accepted: { text: "Accepted", icon: CheckCircle2, cls: "text-[#1D4ED8]" },
  in_progress: { text: "In Progress", icon: Clock, cls: "text-[#D97706]" },
  closed: { text: "Closed", icon: CheckCircle2, cls: "text-[#15803D]" },
  rejected: { text: "Rejected", icon: XCircle, cls: "text-black/50" },
};

export function ClusterSection({
  clusters,
  selectedDistrict,
  onSelectDistrict,
  onInspectCluster,
}: ClusterSectionProps) {
  const [selectedDept, setSelectedDept] = useState<Department | "ALL">("ALL");

  const filtered = clusters.filter((c) => {
    const deptMatch = selectedDept === "ALL" || c.department === selectedDept;
    const distMatch = selectedDistrict === "ALL" || c.district === selectedDistrict;
    return deptMatch && distMatch;
  });

  return (
    <section
      id="clusters"
      className="bg-[#FAF7F2] py-20 px-4 sm:px-6 border-b border-black/10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Clean Header + Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-sm font-semibold text-[#7A141D] mb-2">
              Recurring Service Issues
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141210]">
              Top Recurring Problems
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedDistrict !== "ALL" && (
              <button
                onClick={() => onSelectDistrict("ALL")}
                className="rounded-full bg-[#7A141D] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                District: {selectedDistrict} ✕
              </button>
            )}
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedDept === dept
                    ? "bg-[#141210] text-[#F5C518]"
                    : "bg-white/80 text-black/75 hover:bg-white"
                }`}
              >
                {dept === "ALL" ? "All Departments" : dept}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Open List Layout (no repetitive heavy boxes) */}
        <div className="divide-y divide-black/10 border-t border-b border-black/10">
          {filtered.map((cluster) => {
            const sev = SEVERITY_STYLE[cluster.severity] ?? SEVERITY_STYLE.high;
            const st = STATUS_BADGE[cluster.status] ?? STATUS_BADGE.open;
            const StatusIcon = st.icon;

            return (
              <div
                key={cluster.id}
                onClick={() => onInspectCluster(cluster)}
                className="group py-6 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-2xl hover:bg-white transition-colors cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
              >
                {/* Left: Index + Title + Summary */}
                <div className="lg:col-span-6 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-bold text-black/40">
                      #{cluster.indexCode}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${sev.text}`}>
                      <span className={`h-2 w-2 rounded-full ${sev.dot}`} />
                      {sev.label}
                    </span>
                    <span className="text-black/55">
                      {cluster.district} · {cluster.department}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-[#141210] group-hover:text-[#7A141D] transition-colors">
                    {cluster.title}
                  </h3>

                  <p className="text-sm text-black/65 line-clamp-2">
                    {cluster.rootCauseSummary}
                  </p>
                </div>

                {/* Middle: Clean Key Metrics */}
                <div className="lg:col-span-4 grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-black/50">Tickets</div>
                    <div className="text-xl font-bold text-[#141210]">
                      {cluster.ticketCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-black/50">Repeat Rate</div>
                    <div className="text-xl font-bold text-[#B91C1C]">
                      {cluster.repeatRate}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-black/50">Premature</div>
                    <div className="text-xl font-bold text-[#D97706]">
                      {cluster.prematureClosureRate}%
                    </div>
                  </div>
                </div>

                {/* Right: Status + Action */}
                <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-end justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${st.cls}`}
                  >
                    <StatusIcon className="w-4 h-4" />
                    {st.text}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7A141D] group-hover:translate-x-0.5 transition-transform">
                    Open Workbench <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
