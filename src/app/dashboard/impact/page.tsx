"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { Info } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PreventionImpactWindow } from "@/lib/domain-types";

export default function PreventionImpactPage() {
  const [windows, setWindows] = useState<PreventionImpactWindow[]>([]);
  const [summary, setSummary] = useState({
    completionRate: 0,
    completedActions: 0,
    totalActions: 0,
    avgImplementationDays: 0,
  });

  useEffect(() => {
    fetch("/api/analytics/prevention-impact")
      .then((r) => r.json())
      .then((d) => {
        setWindows(d.impactWindows ?? []);
        if (d.summary) setSummary(d.summary);
      });
  }, []);

  return (
    <AppShell
      title="Prevention Impact Analytics"
      subtitle="Comparable 30-day before/after monitoring (Observed reduction clearly distinguished from proven causation)"
    >
      <div className="space-y-6">
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-xs text-blue-950 flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB]" />
          <span>
            <strong>Methodological Note:</strong> All percentages below represent{" "}
            <strong>observed reductions</strong> across comparable 30-day windows
            adjusted for reporting volume—not automatic proof of sole causation.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <div className="text-xs text-slate-500">Intervention Completion Rate</div>
            <div className="text-3xl font-extrabold text-[#0F172A] mt-1">
              {summary.completionRate}%
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {summary.completedActions} of {summary.totalActions} actions completed
            </div>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <div className="text-xs text-slate-500">Avg Implementation Time</div>
            <div className="text-3xl font-extrabold text-[#0D9488] mt-1">
              {summary.avgImplementationDays} days
            </div>
            <div className="text-xs text-slate-500 mt-1">
              From recommendation approval to field closure
            </div>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <div className="text-xs text-slate-500">Top Observed Reduction</div>
            <div className="text-3xl font-extrabold text-emerald-700 mt-1">
              64%
            </div>
            <div className="text-xs text-slate-500 mt-1">
              50 → 18 related complaints (Sehore Water)
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-6">
          <h3 className="text-sm font-bold text-[#0F172A] mb-4">
            30-Day Complaint Volume: Before vs. After Intervention
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={windows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="district" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="before30dCount" fill="#1E3A8A" name="Before (30d)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="after30dCount" fill="#0D9488" name="After (30d)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {windows.map((w) => (
            <div
              key={w.id}
              className="rounded-xl bg-white border border-slate-200 p-5 space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#2563EB]">{w.district}</span>
                <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 font-bold">
                  {w.observedReductionPct}% Observed Drop
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                {w.interventionTitle}
              </h4>
              <div className="text-xs text-slate-600 space-y-1">
                <div>Area: {w.affectedLocations}</div>
                <div>
                  Volume: <strong>{w.before30dCount}</strong> →{" "}
                  <strong className="text-emerald-700">{w.after30dCount}</strong>{" "}
                  complaints
                </div>
                <div>
                  Repeat Rate: {w.beforeRepeatRate}% → {w.afterRepeatRate}%
                </div>
              </div>
              <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                {w.caveatNote}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
