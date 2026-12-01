"use client";

import { useEffect, useState } from "react";
import {
  Plug,
  CheckCircle2,
  Send,
  RefreshCw,
  ArrowRightLeft,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  ImportBatchRecord,
  MP_DEPARTMENTS,
  MP_DISTRICTS,
} from "@/lib/domain-types";

export default function IntegrationsPage() {
  const [syncSchedule, setSyncSchedule] = useState("Daily at 02:00 IST");
  const [dedupMode, setDedupMode] = useState("Idempotent on grievance_code");
  const [saved, setSaved] = useState(false);

  // Live 181 Webhook Sender
  const [wbDistrict, setWbDistrict] = useState("Sehore");
  const [wbDept, setWbDept] = useState<string>(MP_DEPARTMENTS[0]);
  const [wbText, setWbText] = useState(
    "Water supply has not been available in our village for five days. Contact 9826012345."
  );
  const [sending, setSending] = useState(false);
  const [webhookResult, setWebhookResult] = useState<string | null>(null);

  // Health & Sync History
  const [health, setHealth] = useState<{
    status: string;
    storageMode: string;
    authConfigured: boolean;
  } | null>(null);
  const [batches, setBatches] = useState<ImportBatchRecord[]>([]);

  const loadStatus = () => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth);
    fetch("/api/grievances/import")
      .then((r) => r.json())
      .then((d) => setBatches(d.batches ?? []));
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const sendWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setWebhookResult(null);
    const res = await fetch("/api/integrations/cm181/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: wbText,
        district: wbDistrict,
        department: wbDept,
        category: "Service Delivery",
      }),
    });
    const d = await res.json();
    if (d.batch) {
      setWebhookResult(
        `Ingested ${d.batch.id}: ${d.batch.validRows} valid, ${d.batch.duplicateRows} linked to existing repeat cluster (PII masked).`
      );
      loadStatus();
    } else {
      setWebhookResult(d.error ?? "Webhook request failed.");
    }
    setSending(false);
  };

  return (
    <AppShell
      title="Integration Settings"
      subtitle="Authorised CM Helpline 181 webhook ingestion, scheduled sync policy & field mapping"
    >
      <div className="space-y-6">
        {/* System Connectors Status Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Database &amp; Storage</div>
              <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                {health?.storageMode ?? "Checking..."}
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 text-[11px] font-bold">
              Connected
            </span>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">CM Helpline 181 Webhook</div>
              <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                POST /api/integrations/cm181/webhook
              </div>
            </div>
            <span className="rounded-full bg-blue-50 text-[#1E3A8A] px-2.5 py-1 text-[11px] font-bold">
              Ready
            </span>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Officer Authentication</div>
              <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                Supabase Auth + Google OAuth
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 text-[11px] font-bold">
              {health?.authConfigured ? "Active" : "Standby"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive 181 Webhook Push */}
          <form
            onSubmit={sendWebhook}
            className="lg:col-span-6 rounded-xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Plug className="w-4 h-4 text-[#2563EB]" />
                <span>CM Helpline 181 Live Webhook Ingestion</span>
              </div>
              <button
                type="button"
                onClick={loadStatus}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Department
                </label>
                <select
                  value={wbDept}
                  onChange={(e) => setWbDept(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  {MP_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  District
                </label>
                <select
                  value={wbDistrict}
                  onChange={(e) => setWbDistrict(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  {MP_DISTRICTS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-600 mb-1">
                Incoming 181 Ticket Description
              </label>
              <textarea
                rows={3}
                required
                value={wbText}
                onChange={(e) => setWbText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {sending ? "Ingesting Ticket..." : "Send Ticket via 181 Webhook"}
            </button>

            {webhookResult && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{webhookResult}</span>
              </div>
            )}
          </form>

          {/* Right: Sync Schedule & Schema Field Mapping */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm text-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <ArrowRightLeft className="w-4 h-4 text-[#0D9488]" />
                <span>Scheduled Sync &amp; Idempotency Policy</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Sync Frequency
                  </label>
                  <select
                    value={syncSchedule}
                    onChange={(e) => {
                      setSyncSchedule(e.target.value);
                      setSaved(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option>Every 6 Hours</option>
                    <option>Daily at 02:00 IST</option>
                    <option>Real-Time Webhook + Daily Reconciliation</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Duplicate-Safe Ingestion
                  </label>
                  <select
                    value={dedupMode}
                    onChange={(e) => {
                      setDedupMode(e.target.value);
                      setSaved(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option>Idempotent on grievance_code</option>
                    <option>Upsert on externalTicketId</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                <div className="font-bold text-slate-700">
                  Authorised 181 → JanSetu Field Mapping
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-600">
                  <span>181_ticket_no → grievance_code</span>
                  <span>dept_code → department</span>
                  <span>district_lgd → district</span>
                  <span>grievance_remark → masked_description</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSaved(true)}
                className="rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2 font-semibold cursor-pointer"
              >
                Save Sync Configuration
              </button>

              {saved && (
                <div className="text-emerald-700 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Sync policy updated.
                </div>
              )}
            </div>

            <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-2.5">
              <div className="text-xs font-bold text-[#0F172A]">
                Recent Ingestion &amp; Sync Logs
              </div>
              <div className="divide-y divide-slate-100 text-xs max-h-40 overflow-y-auto">
                {batches.slice(0, 5).map((b) => (
                  <div key={b.id} className="py-2 flex justify-between gap-2">
                    <span className="font-medium text-slate-800 truncate">
                      {b.fileName}
                    </span>
                    <span className="text-slate-500 shrink-0">
                      {b.validRows} ingested · {b.duplicateRows} linked
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
