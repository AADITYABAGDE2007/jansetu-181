"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SystemAlert } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";

export default function AlertsPage() {
  const { user } = useDemoSession();
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);

  useEffect(() => {
    fetch("/api/alerts")
      .then((r) => r.json())
      .then((d) => setAlerts(d.alerts ?? []));
  }, []);

  const acknowledge = async (id: string) => {
    const res = await fetch("/api/alerts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        acknowledged: true,
        actorEmail: user?.email ?? "officer@mp.demo.gov.in",
      }),
    });
    const d = await res.json();
    if (d.alerts) setAlerts(d.alerts);
  };

  return (
    <AppShell
      title="System Alerts"
      subtitle="Early warnings for rising repeat complaints, emerging hotspots & overdue actions"
    >
      <div className="space-y-4">
        {alerts.map((a) => (
          <div
            key={a.id}
            className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                    a.severity === "Critical"
                      ? "bg-rose-50 text-rose-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {a.severity}
                </span>
                <span className="font-semibold text-[#2563EB]">{a.alertType}</span>
                <span className="text-slate-500">
                  · {a.district} · {a.department}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Bell className="w-4 h-4 text-slate-400" />
                {a.title}
              </h3>
              <p className="text-xs text-slate-600">{a.description}</p>
            </div>

            {a.acknowledged ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                <CheckCircle2 className="w-4 h-4" /> Acknowledged
              </span>
            ) : (
              <button
                onClick={() => acknowledge(a.id)}
                className="rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold shrink-0 cursor-pointer"
              >
                Acknowledge
              </button>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
