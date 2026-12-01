"use client";

import { useState } from "react";
import { Plug, ShieldAlert, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export default function IntegrationsPage() {
  const [syncSchedule, setSyncSchedule] = useState("Daily at 02:00 IST");
  const [saved, setSaved] = useState(false);
  const [webhookMsg, setWebhookMsg] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const simulateWebhook = async () => {
    setTesting(true);
    setWebhookMsg(null);
    const res = await fetch("/api/integrations/cm181/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description:
          "Water supply has not been available in our village for five days. Citizen Ramesh phone 9826012345.",
        department: "Public Health Engineering",
        district: "Sehore",
        block: "Ichhawar",
        category: "Drinking Water Supply",
      }),
    });
    const d = await res.json();
    if (d.batch) {
      setWebhookMsg(
        `Webhook ingested 181 ticket (${d.batch.validRows} valid, ${d.batch.duplicateRows} matched to repeat cluster, PII masked).`
      );
    }
    setTesting(false);
  };

  return (
    <AppShell
      title="Integration Settings"
      subtitle="Future CM Helpline 181 & Departmental Portal API Readiness"
    >
      <div className="space-y-6">
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-amber-900">
                Integration not connected – Demo Mode
              </div>
              <div className="text-xs text-amber-800">
                JanSetu AI does not scrape CM Helpline 181 or claim live
                government database access. Authorised REST API &amp; CSV
                endpoints are ready for departmental onboarding.
              </div>
            </div>
          </div>
          <span className="rounded-full bg-amber-200/70 px-3 py-1 text-xs font-bold text-amber-900 shrink-0">
            DEMO MODE
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <Plug className="w-4 h-4 text-[#2563EB]" />
              <span>Authorised Ingestion Configuration</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  CM Helpline 181 Authorised Endpoint
                </label>
                <input
                  readOnly
                  value="https://api.cmhelpline.mp.gov.in/v1/deidentified-export (Pending MoU)"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Scheduled Sync Window
                </label>
                <select
                  value={syncSchedule}
                  onChange={(e) => setSyncSchedule(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option>Every 6 Hours</option>
                  <option>Daily at 02:00 IST</option>
                  <option>Manual CSV / API Push Only</option>
                </select>
              </div>
              <button
                onClick={() => setSaved(true)}
                className="rounded-lg bg-[#0F172A] text-white px-4 py-2 font-semibold cursor-pointer"
              >
                Save Demo Schedule
              </button>
              {saved && (
                <div className="text-emerald-700 flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4" /> Schedule preference saved in Demo Mode.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Available Platform REST APIs
            </h3>
            <div className="space-y-2 text-xs text-slate-700 font-mono bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>POST /api/integrations/cm181/webhook</div>
              <div>POST /api/grievances/import</div>
              <div>GET /api/grievances</div>
              <div>GET /api/grievances/[id]</div>
              <div>POST /api/analysis/run</div>
              <div>GET /api/clusters</div>
              <div>GET /api/root-causes</div>
              <div>POST /api/root-causes/[id]/verify</div>
              <div>GET /api/recommendations</div>
              <div>PATCH /api/actions/[id]</div>
              <div>GET /api/analytics/overview</div>
              <div>GET /api/analytics/prevention-impact</div>
            </div>
            <div className="pt-2 space-y-2">
              <button
                onClick={simulateWebhook}
                disabled={testing}
                className="rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {testing ? "Sending 181 Ticket..." : "Simulate Live 181 Webhook Push"}
              </button>
              {webhookMsg && (
                <div className="text-xs text-emerald-700 font-medium">
                  {webhookMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
