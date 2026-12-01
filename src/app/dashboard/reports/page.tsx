"use client";

import { Download, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const REPORT_TYPES = [
  { id: "state", title: "State-Level Executive Summary", desc: "Overall grievance volume, repeat rate, and cluster summary across MP." },
  { id: "department", title: "Department-Wise Analysis", desc: "Breakdown across all 10 government line departments." },
  { id: "district", title: "District-Wise Hotspot Report", desc: "District & block-level repeat complaint concentrations." },
  { id: "root-causes", title: "Root-Cause Findings & Verification", desc: "Verified and unverified root-cause hypotheses with evidence." },
  { id: "impact", title: "Prevention Impact Report", desc: "Comparable 30-day before/after intervention outcomes." },
];

export default function ReportsPage() {
  const downloadCsv = async (type: string) => {
    const res = await fetch("/api/analytics/overview");
    const data = await res.json();

    let csv = "Name,Total,Repeat\n";
    const rows =
      type === "district"
        ? data.districtDistribution
        : data.departmentDistribution;
    for (const r of rows ?? []) {
      csv += `"${r.name}",${r.total},${r.repeat}\n`;
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jansetu_ai_${type}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Downloadable Reports"
      subtitle="Export CSV datasets and printable PDF executive briefings (DEMO DATA)"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {REPORT_TYPES.map((rep) => (
          <div
            key={rep.id}
            className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-sm"
          >
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">{rep.title}</h3>
              <p className="text-xs text-slate-600 mt-1">{rep.desc}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadCsv(rep.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download CSV
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Export PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
