"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AppShell } from "@/components/AppShell";
import { MP_DISTRICTS, RootCauseFinding } from "@/lib/domain-types";
import type { DistrictMapPoint } from "@/components/MpLeafletMap";

const MpLeafletMap = dynamic(
  () => import("@/components/MpLeafletMap").then((m) => m.MpLeafletMap),
  { ssr: false, loading: () => <div className="h-[440px] bg-slate-100 rounded-xl animate-pulse" /> }
);

export default function GeographyPage() {
  const [points, setPoints] = useState<DistrictMapPoint[]>([]);
  const [selected, setSelected] = useState<string>("Sehore");
  const [rootCauses, setRootCauses] = useState<RootCauseFinding[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/analytics/overview").then((r) => r.json()),
      fetch("/api/root-causes").then((r) => r.json()),
    ]).then(([ov, rc]) => {
      const distMap = new Map<string, { total: number; repeat: number }>();
      for (const d of ov.districtDistribution ?? []) {
        distMap.set(d.name, { total: d.total, repeat: d.repeat });
      }
      const pts: DistrictMapPoint[] = MP_DISTRICTS.map((d) => {
        const stats = distMap.get(d.name) ?? { total: 0, repeat: 0 };
        return {
          name: d.name,
          division: d.division,
          lat: d.lat,
          lng: d.lng,
          total: stats.total,
          repeat: stats.repeat,
          repeatRate: stats.total > 0 ? Math.round((stats.repeat / stats.total) * 100) : 0,
        };
      });
      setPoints(pts);
      setRootCauses(rc.rootCauses ?? []);
    });
  }, []);

  const activePoint = points.find((p) => p.name === selected) ?? points[0];
  const districtCauses = rootCauses.filter((r) => r.district === selected);

  return (
    <AppShell
      title="Geographic Intelligence — Madhya Pradesh"
      subtitle="Interactive Leaflet + OpenStreetMap view with clearly labelled synthetic DEMO DATA markers"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Click any district marker to inspect local hotspots
            </span>
            <span className="text-slate-500">Synthetic Demo Coordinates</span>
          </div>
          <MpLeafletMap
            points={points}
            selectedName={selected}
            onSelect={setSelected}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {activePoint && (
            <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#2563EB]">
                    {activePoint.division} Division · DEMO DATA
                  </div>
                  <h2 className="text-2xl font-bold text-[#0F172A]">
                    {activePoint.name} District
                  </h2>
                </div>
                <span className="rounded-full bg-rose-50 text-rose-700 px-3 py-1 text-xs font-bold">
                  {activePoint.repeatRate}% Repeat Rate
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Total</div>
                  <div className="text-xl font-bold">{activePoint.total}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Repeats</div>
                  <div className="text-xl font-bold text-rose-600">
                    {activePoint.repeat}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Root Causes</div>
                  <div className="text-xl font-bold text-[#2563EB]">
                    {districtCauses.length}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-700">
                  Probable Root Causes in {activePoint.name}
                </div>
                {districtCauses.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Background unclustered grievances only.
                  </p>
                ) : (
                  districtCauses.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1"
                    >
                      <div className="font-bold text-[#1E3A8A]">
                        {c.clusterCode} · {c.department}
                      </div>
                      <div className="text-slate-700">{c.probableRootCause}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* District Quick Picker */}
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <div className="text-xs font-bold text-slate-700 mb-2">
              All 12 Pilot Districts
            </div>
            <div className="flex flex-wrap gap-1.5">
              {points.map((p) => (
                <button
                  key={p.name}
                  onClick={() => setSelected(p.name)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    p.name === selected
                      ? "bg-[#0F172A] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {p.name} ({p.repeatRate}%)
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
