"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PlatformAuditLog } from "@/lib/domain-types";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<PlatformAuditLog[]>([]);

  useEffect(() => {
    fetch("/api/audit-logs")
      .then((r) => r.json())
      .then((d) => setLogs(d.auditLogs ?? []));
  }, []);

  return (
    <AppShell
      title="Audit Logs"
      subtitle="Immutable record of all human verifications, action updates & CSV imports"
    >
      <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-100">
        {logs.map((l) => (
          <div
            key={l.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-blue-50 text-[#1E3A8A] px-2 py-0.5 font-bold">
                  {l.action}
                </span>
                <span className="font-semibold text-slate-800">{l.actorEmail}</span>
                <span className="text-slate-500">({l.actorRole})</span>
              </div>
              <p className="text-slate-700">{l.details}</p>
            </div>
            <div className="text-slate-400 shrink-0">
              {new Date(l.timestamp).toLocaleString("en-IN")}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
