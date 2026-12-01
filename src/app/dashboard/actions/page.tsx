"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ActionStatus, PreventiveAction } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";

const ALL_STATUSES: ActionStatus[] = [
  "Pending",
  "Accepted",
  "In Progress",
  "Under Verification",
  "Completed",
  "Rejected",
  "Overdue",
];

export default function ActionsPage() {
  const { user, accessToken } = useDemoSession();
  const [actions, setActions] = useState<PreventiveAction[]>([]);
  const [selected, setSelected] = useState<PreventiveAction | null>(null);
  const [status, setStatus] = useState<ActionStatus>("In Progress");
  const [note, setNote] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/actions")
      .then((r) => r.json())
      .then((d) => {
        setActions(d.actions ?? []);
        if (d.actions?.[0]) {
          setSelected(d.actions[0]);
          setStatus(d.actions[0].status);
        }
      });
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;
    const res = await fetch(`/api/actions/${selected.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        status,
        note,
        evidenceNote,
        actorEmail: user?.email ?? "officer@mp.demo.gov.in",
      }),
    });
    const d = await res.json();
    if (d.action) {
      setActions((prev) =>
        prev.map((a) => (a.id === d.action.id ? d.action : a))
      );
      setSelected(d.action);
      setNote("");
    }
    setSaving(false);
  };

  return (
    <AppShell
      title="Preventive Action Tracker"
      subtitle="Assign teams, set deadlines, upload verification evidence & track action history"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-3">
          {actions.map((act) => (
            <button
              key={act.id}
              onClick={() => {
                setSelected(act);
                setStatus(act.status);
                setEvidenceNote(act.evidenceNote ?? "");
              }}
              className={`w-full text-left rounded-xl border p-4 cursor-pointer transition-all ${
                selected?.id === act.id
                  ? "bg-white border-[#2563EB] ring-2 ring-blue-100"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-[#1E3A8A]">
                  {act.id} · {act.department}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                  {act.status}
                </span>
              </div>
              <div className="text-sm font-bold text-[#0F172A]">{act.title}</div>
              <div className="text-xs text-slate-500 mt-1">
                Team: {act.assignedTeam} · Due: {act.deadline}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-6">
          {selected && (
            <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm">
              <div>
                <div className="text-xs font-bold text-[#2563EB]">
                  {selected.id} · {selected.district}
                </div>
                <h2 className="text-lg font-bold text-[#0F172A] mt-0.5">
                  {selected.title}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  {selected.actionDescription}
                </p>
              </div>

              <form onSubmit={handleUpdate} className="space-y-3 border-t border-slate-200 pt-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Update Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ActionStatus)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Progress Note / Rejection Reason
                  </label>
                  <input
                    required
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Describe field work completed or reason..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Verification Evidence Reference (Optional)
                  </label>
                  <input
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                    placeholder="e.g. Geo-tagged pressure test log #402"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white py-2.5 text-xs font-bold cursor-pointer"
                >
                  {saving ? "Saving Update..." : "Save Action Update"}
                </button>
              </form>

              <div className="border-t border-slate-200 pt-4 space-y-2">
                <div className="text-xs font-bold text-slate-700">
                  Action History ({selected.updates.length})
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selected.updates.map((u, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-slate-50 p-2.5 border border-slate-200 text-xs"
                    >
                      <div className="flex justify-between font-semibold">
                        <span>{u.status}</span>
                        <span className="text-slate-400">
                          {new Date(u.timestamp).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      <p className="text-slate-700 mt-0.5">{u.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
