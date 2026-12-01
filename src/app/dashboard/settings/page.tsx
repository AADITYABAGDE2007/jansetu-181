"use client";

import { useState } from "react";
import { RotateCcw, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export default function SettingsPage() {
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setLoading(true);
    const res = await fetch("/api/demo/reset", { method: "POST" });
    const d = await res.json();
    setResetMsg(
      `Demo dataset reset cleanly: ${d.totalGrievances} synthetic grievances and ${d.clusters} clusters restored.`
    );
    setLoading(false);
  };

  return (
    <AppShell
      title="Platform Settings"
      subtitle="Local Demo Mode controls & dataset management"
    >
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <h3 className="text-base font-bold text-[#0F172A]">
            Reset Synthetic Demo Data
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Restore the baseline 1,560 synthetic DEMO DATA grievances, 10
            clusters, root causes, recommendations, and preventive actions.
          </p>
          <button
            onClick={handleReset}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            {loading ? "Resetting..." : "Reset Demo Data"}
          </button>

          {resetMsg && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{resetMsg}</span>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
