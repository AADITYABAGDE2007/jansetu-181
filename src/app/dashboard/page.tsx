"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { MP_DEPARTMENTS, MP_DISTRICTS } from "@/lib/domain-types";

interface OverviewData {
  kpis: {
    totalGrievances: number;
    repeatGrievances: number;
    repeatRate: number;
    identifiedClusters: number;
    probableRootCauses: number;
    preventiveRecommendations: number;
    actionsImplemented: number;
    totalActions: number;
    highRiskDistrictsCount: number;
    classificationF1: number;
    reviewAcceptanceRate: number;
    timeToIdentifyHours: number;
    actionClosureRate: number;
    slaBreachedSample: number;
    prematureClosureSample: number;
  };
  highRiskDistricts: Array<{ name: string; total: number; repeat: number; repeatRate: number }>;
  monthlyTrends: Array<{ month: string; total: number; repeat: number; firstTime: number }>;
  departmentDistribution: Array<{ name: string; total: number; repeat: number }>;
  districtDistribution: Array<{ name: string; total: number; repeat: number }>;
  categoryDistribution: Array<{ name: string; value: number }>;
  rootCauseDistribution: Array<{ name: string; value: number }>;
  actionStatusDistribution: Array<{ name: string; value: number }>;
}

const COLORS = ["#0F172A", "#2563EB", "#0D9488", "#D97706", "#E11D48", "#6366F1", "#059669", "#64748B"];

export default function DashboardOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [department, setDepartment] = useState("ALL");
  const [district, setDistrict] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (department !== "ALL") params.set("department", department);
    if (district !== "ALL") params.set("district", district);
    if (category !== "ALL") params.set("category", category);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    fetch(`/api/analytics/overview?${params.toString()}`)
      .then((r) => r.json())
      .then(setData);
  }, [department, district, category, dateFrom, dateTo]);

  return (
    <AppShell
      title="Executive Overview"
      subtitle="Statewide repeat-complaint intelligence, root causes & preventive action status"
    >
      <div className="space-y-6">
        {/* Working Filters */}
        <div className="rounded-xl bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="ALL">All 10 Departments</option>
              {MP_DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              District
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="ALL">All 12 Districts</option>
              {MP_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="ALL">All Categories</option>
              {[
                "Drinking Water Supply",
                "Pension Payment Delay",
                "Electricity Interruption",
                "Ration Distribution",
                "Land Record Correction",
                "Scholarship Delay",
                "Sanitation & Drainage",
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              From Date
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        {!data ? (
          <div className="rounded-xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading statewide analytics...
          </div>
        ) : (
          <>
            {/* P1 Success Measures Strip */}
            <div className="rounded-xl bg-[#0F172A] text-white p-4 grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div>
                <div className="text-[11px] text-slate-400">Classification F1</div>
                <div className="text-xl font-bold text-white tabular-nums">
                  {data.kpis.classificationF1.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Root-Cause Acceptance</div>
                <div className="text-xl font-bold text-emerald-400 tabular-nums">
                  {data.kpis.reviewAcceptanceRate}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Repeat Complaint Rate</div>
                <div className="text-xl font-bold text-amber-300 tabular-nums">
                  {data.kpis.repeatRate}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Time to Identify Issue</div>
                <div className="text-xl font-bold text-blue-300 tabular-nums">
                  {data.kpis.timeToIdentifyHours}h
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Action Closure Rate</div>
                <div className="text-xl font-bold text-teal-300 tabular-nums">
                  {data.kpis.actionClosureRate}%
                </div>
              </div>
            </div>

            {/* 8 KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Grievances Analysed", value: data.kpis.totalGrievances.toLocaleString() },
                { label: "Repeat Grievances", value: data.kpis.repeatGrievances.toLocaleString() },
                { label: "Repeat Percentage", value: `${data.kpis.repeatRate}%` },
                { label: "Identified Clusters", value: data.kpis.identifiedClusters },
                { label: "Probable Root Causes", value: data.kpis.probableRootCauses },
                { label: "Preventive Recommendations", value: data.kpis.preventiveRecommendations },
                { label: "Actions Implemented", value: `${data.kpis.actionsImplemented} / ${data.kpis.totalActions}` },
                { label: "High-Risk Districts", value: data.kpis.highRiskDistrictsCount },
              ].map((k) => (
                <div
                  key={k.label}
                  className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm"
                >
                  <div className="text-xs font-medium text-slate-500">{k.label}</div>
                  <div className="text-2xl font-bold text-[#0F172A] mt-1">{k.value}</div>
                </div>
              ))}
            </div>

            {/* Charts Row 1: Monthly Trends + Repeat vs First-time */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-[#0F172A] mb-4">
                  Monthly Grievance Trends
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="total" stroke="#0F172A" fill="#DBEAFE" name="Total" />
                      <Area type="monotone" dataKey="repeat" stroke="#E11D48" fill="#FFE4E6" name="Repeat" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-[#0F172A] mb-4">
                  Repeat vs. First-Time Complaints
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="firstTime" fill="#0D9488" name="First-Time" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="repeat" fill="#1E3A8A" name="Repeat" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Charts Row 2: Department-wise + District-wise */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-[#0F172A] mb-4">
                  Department-Wise Distribution
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.departmentDistribution.slice(0, 6)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={145} tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="total" fill="#2563EB" name="Total" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="repeat" fill="#E11D48" name="Repeat" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-[#0F172A] mb-4">
                  District-Wise Distribution
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.districtDistribution.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="total" fill="#0F172A" name="Total" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="repeat" fill="#0D9488" name="Repeat" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Charts Row 3: Category-wise + Root-Cause Distribution + Preventive Action Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-[#0F172A] mb-3">
                  Category-Wise Complaints
                </h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.categoryDistribution} dataKey="value" nameKey="name" innerRadius={40} outerRadius={75}>
                        {data.categoryDistribution.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-[#0F172A] mb-3">
                  Root-Cause Distribution
                </h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.rootCauseDistribution} dataKey="value" nameKey="name" innerRadius={40} outerRadius={75}>
                        {data.rootCauseDistribution.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[(idx + 2) % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-[#0F172A] mb-3">
                  Preventive Action Status
                </h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.actionStatusDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#0D9488" name="Actions" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
