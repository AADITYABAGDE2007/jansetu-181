"use client";

import { UserCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DEMO_USERS } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";

const PERMISSIONS = [
  { role: "State Administrator", scope: "Statewide overview, department comparisons, user & integration settings" },
  { role: "Department Officer", scope: "Department analytics, root-cause verification, action assignments" },
  { role: "District Officer", scope: "District & block hotspots, local root causes, field verification" },
  { role: "Data Analyst", scope: "CSV imports, data validation, TF-IDF similarity confirmation, reports" },
];

export default function UsersPage() {
  const { user, loginAsRole } = useDemoSession();

  return (
    <AppShell
      title="User Management & Role-Based Access"
      subtitle="4 government roles with server- and database-level RBAC enforcement"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DEMO_USERS.map((u) => {
            const active = user?.role === u.role;
            return (
              <div
                key={u.id}
                className={`rounded-xl bg-white border p-5 flex items-center justify-between gap-4 ${
                  active ? "border-[#2563EB] ring-2 ring-blue-100" : "border-slate-200"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                    <UserCheck className="w-4 h-4 text-[#0D9488]" />
                    <span>{u.name}</span>
                  </div>
                  <div className="text-xs text-slate-600">{u.email}</div>
                  <div className="text-xs font-semibold text-[#1E3A8A]">
                    {u.roleLabel} {u.department ? `· ${u.department}` : u.district ? `· ${u.district}` : "· Statewide"}
                  </div>
                </div>
                <button
                  onClick={() => loginAsRole(u.role)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    active
                      ? "bg-[#2563EB] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {active ? "Active Role" : "Switch Role"}
                </button>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-3">
          <h3 className="text-sm font-bold text-[#0F172A]">Role Permissions Matrix</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {PERMISSIONS.map((p) => (
              <div key={p.role} className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <span className="font-bold text-[#0F172A]">{p.role}</span>
                <span className="text-slate-600">{p.scope}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
