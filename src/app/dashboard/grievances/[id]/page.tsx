"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { GrievanceCluster, GrievanceRecord } from "@/lib/domain-types";

export default function GrievanceDetailPage() {
  const params = useParams<{ id: string }>();
  const [grievance, setGrievance] = useState<GrievanceRecord | null>(null);
  const [related, setRelated] = useState<GrievanceRecord[]>([]);
  const [cluster, setCluster] = useState<GrievanceCluster | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/grievances/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((d) => {
        setGrievance(d.grievance);
        setRelated(d.related ?? []);
        setCluster(d.cluster ?? null);
      })
      .catch(() => setError(true));
  }, [params.id]);

  return (
    <AppShell
      title={grievance ? `Grievance ${grievance.grievanceCode}` : "Grievance Detail"}
      subtitle="Masked complaint record, history & related recurring grievances"
    >
      <div className="space-y-6">
        <Link
          href="/dashboard/grievances"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Grievance Explorer
        </Link>

        {error ? (
          <div className="rounded-xl bg-white border border-slate-200 p-8 text-center text-sm text-rose-600">
            Grievance record not found.
          </div>
        ) : !grievance ? (
          <div className="rounded-xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading grievance details...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2563EB]">
                  {grievance.grievanceCode}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 text-teal-800 px-3 py-1 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> PII Masked
                </span>
              </div>

              <p className="text-base font-medium text-[#0F172A] leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                {grievance.maskedDescription}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs pt-2">
                <div>
                  <span className="text-slate-500 block">Department</span>
                  <span className="font-bold">{grievance.department}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Category</span>
                  <span className="font-bold">{grievance.category}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Location</span>
                  <span className="font-bold">
                    {grievance.village}, {grievance.block}, {grievance.district}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Status</span>
                  <span className="font-bold">{grievance.status}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Priority</span>
                  <span className="font-bold">{grievance.priority}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Repeat Group</span>
                  <span className="font-bold text-[#2563EB]">
                    {grievance.repeatGroupId}
                  </span>
                </div>
              </div>

              {cluster && (
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-xs space-y-1">
                  <div className="font-bold text-[#1E3A8A]">
                    Linked Cluster: {cluster.clusterCode} — {cluster.title}
                  </div>
                  <div className="text-slate-700">
                    {cluster.grievanceCount} grievances · {cluster.recurrenceFrequency}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Related Grievances ({related.length})
              </h3>
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    href={`/dashboard/grievances/${r.id}`}
                    className="block py-3 hover:bg-slate-50 px-2 -mx-2 rounded-lg"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#2563EB]">
                        {r.grievanceCode}
                      </span>
                      <span className="text-slate-500">
                        {r.village}, {r.block}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1 line-clamp-2">
                      {r.maskedDescription}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
