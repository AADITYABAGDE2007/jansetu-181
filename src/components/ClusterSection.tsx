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
  critical: { dot: "bg-rose-600", text: "text-rose-700", label: "Critical" },
  high: { dot: "bg-amber-500", text: "text-amber-700", label: "High Repeat" },
  moderate: { dot: "bg-emerald-600", text: "text-emerald-700", label: "Moderate" },
};

const STATUS_BADGE: Record<
  string,
  { text: string; icon: typeof CheckCircle2; cls: string }
> = {
  open: { text: "Awaiting Review", icon: AlertOctagon, cls: "text-rose-700" },
  accepted: { text: "Accepted", icon: CheckCircle2, cls: "text-blue-700" },
  in_progress: { text: "In Progress", icon: Clock, cls: "text-amber-700" },
  closed: { text: "Closed", icon: CheckCircle2, cls: "text-emerald-700" },
  rejected: { text: "Rejected", icon: XCircle, cls: "text-slate-500" },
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
      className="bg-white py-16 px-4 sm:px-8 border-b border-slate-200"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] mb-1">
              Recurring Service Issues
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Top Recurring Problems
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedDistrict !== "ALL" && (
              <button
                onClick={() => onSelectDistrict("ALL")}
                className="rounded-full bg-[#1E3A8A] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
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
                    ? "bg-[#0F172A] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {dept === "ALL" ? "All Departments" : dept}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {filtered.map((cluster) => {
            const sev = SEVERITY_STYLE[cluster.severity] ?? SEVERITY_STYLE.high;
            const st = STATUS_BADGE[cluster.status] ?? STATUS_BADGE.open;
            const StatusIcon = st.icon;

            return (
              <div
                key={cluster.id}
                onClick={() => onInspectCluster(cluster)}
                className="group py-5 px-3 -mx-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
              >
                <div className="lg:col-span-6 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-bold text-slate-400">
                      #{cluster.indexCode}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${sev.text}`}>
                      <span className={`h-2 w-2 rounded-full ${sev.dot}`} />
                      {sev.label}
                    </span>
                    <span className="text-slate-500">
                      {cluster.district} · {cluster.department}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                    {cluster.title}
                  </h3>

                  <p className="text-sm text-slate-600 line-clamp-2">
                    {cluster.rootCauseSummary}
                  </p>
                </div>

                <div className="lg:col-span-4 grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-slate-500">Tickets</div>
                    <div className="text-lg font-bold text-[#0F172A]">
                      {cluster.ticketCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Repeat Rate</div>
                    <div className="text-lg font-bold text-rose-600">
                      {cluster.repeatRate}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Premature</div>
                    <div className="text-lg font-bold text-amber-600">
                      {cluster.prematureClosureRate}%
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-end justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${st.cls}`}
                  >
                    <StatusIcon className="w-4 h-4" />
                    {st.text}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] group-hover:translate-x-0.5 transition-transform">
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
