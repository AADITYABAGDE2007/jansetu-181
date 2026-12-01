"use client";

import { ArrowUpRight } from "lucide-react";
import { DistrictName, DistrictSummary } from "@/lib/types";

interface GeospatialMapProps {
  districts: DistrictSummary[];
  selectedDistrict: DistrictName | "ALL";
  onSelectDistrict: (d: DistrictName | "ALL") => void;
}

export function GeospatialMap({
  districts,
  selectedDistrict,
  onSelectDistrict,
}: GeospatialMapProps) {
  return (
    <section
      id="hotspots"
      className="bg-[#0F172A] text-white py-16 px-4 sm:px-8 border-b border-slate-800"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 mb-1">
              District-Wise Complaint Hotspots
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Where Repeat Complaints Happen Most
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Click any district node or row to filter root-cause clusters and
            compare repeat-complaint velocity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: MP Schematic Map */}
          <div className="lg:col-span-6 relative">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">
                5-District Shadow Pilot · Madhya Pradesh
              </span>
              {selectedDistrict !== "ALL" && (
                <button
                  onClick={() => onSelectDistrict("ALL")}
                  className="text-xs font-semibold text-blue-300 hover:underline cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>

            <svg
              viewBox="0 0 540 340"
              className="w-full h-auto max-h-[340px]"
              role="img"
              aria-label="Madhya Pradesh 5-District Grievance Hotspot Map"
            >
              <path
                d="M140,70 L215,35 L285,55 L320,95 L435,115 L485,155 L445,215 L395,260 L325,275 L250,265 L180,295 L95,275 L65,215 L105,155 Z"
                fill="#1E293B"
                stroke="#3B82F6"
                strokeWidth="2"
              />
              <line
                x1="60"
                y1="170"
                x2="490"
                y2="170"
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="4 4"
              />
              <line
                x1="260"
                y1="30"
                x2="260"
                y2="310"
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="4 4"
              />

              {districts.map((d) => {
                const isSelected = selectedDistrict === d.district;
                const radius = Math.max(14, Math.min(28, d.repeatRate * 0.42));
                const fill =
                  d.repeatRate >= 50
                    ? "#E11D48"
                    : d.repeatRate >= 40
                    ? "#D97706"
                    : "#2563EB";

                return (
                  <g
                    key={d.district}
                    onClick={() =>
                      onSelectDistrict(isSelected ? "ALL" : d.district)
                    }
                    className="cursor-pointer"
                  >
                    <circle
                      cx={d.coordinates.x}
                      cy={d.coordinates.y}
                      r={radius + 9}
                      fill={fill}
                      opacity={isSelected ? 0.35 : 0.18}
                    />
                    <circle
                      cx={d.coordinates.x}
                      cy={d.coordinates.y}
                      r={radius}
                      fill={isSelected ? "#60A5FA" : fill}
                      stroke="#FFFFFF"
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    <text
                      x={d.coordinates.x}
                      y={d.coordinates.y + 4}
                      textAnchor="middle"
                      className="text-[11px] font-bold"
                      fill={isSelected ? "#0F172A" : "#FFFFFF"}
                    >
                      {d.repeatRate}%
                    </text>
                    <text
                      x={d.coordinates.x}
                      y={d.coordinates.y + radius + 17}
                      textAnchor="middle"
                      className="text-xs font-semibold"
                      fill="#FFFFFF"
                    >
                      {d.district}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right: Clean District Comparison Rows */}
          <div className="lg:col-span-6 divide-y divide-white/10 border-t border-b border-white/10">
            {districts.map((d) => {
              const active = selectedDistrict === d.district;
              return (
                <button
                  key={d.district}
                  onClick={() => onSelectDistrict(active ? "ALL" : d.district)}
                  className={`w-full py-4 px-3 -mx-3 rounded-xl flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                    active ? "bg-white/10" : "hover:bg-white/5"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-base font-bold ${
                          active ? "text-blue-300" : "text-white"
                        }`}
                      >
                        {d.district}
                      </span>
                      <span className="text-xs text-slate-400">
                        · {d.topDepartment}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {d.totalTickets} tickets · {d.activeClusters} active clusters ·{" "}
                      {d.prematureClosureRate}% premature closures
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-24 hidden sm:block">
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#3B82F6]"
                          style={{ width: `${d.repeatRate}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-blue-300 w-12 text-right">
                      {d.repeatRate}%
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
