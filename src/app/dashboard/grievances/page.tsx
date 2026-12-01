"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { GrievanceRecord, MP_DEPARTMENTS, MP_DISTRICTS } from "@/lib/domain-types";

export default function GrievanceExplorerPage() {
  const [items, setItems] = useState<GrievanceRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState("");
  const [department, setDepartment] = useState("ALL");
  const [district, setDistrict] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [repeat, setRepeat] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({
      page: String(page),
      pageSize: "15",
      sort,
      department,
      district,
      status,
      repeat,
    });
    if (q.trim()) params.set("q", q.trim());

    fetch(`/api/grievances?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (cancelled) return;
        setItems(res.items ?? []);
        setTotal(res.pagination?.total ?? 0);
        setTotalPages(res.pagination?.totalPages ?? 1);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, q, department, district, status, repeat, sort]);

  return (
    <AppShell
      title="Grievance Explorer"
      subtitle={`Search, filter & inspect ${total.toLocaleString()} de-identified grievances (PII Masked · DEMO DATA)`}
    >
      <div className="space-y-5">
        {/* Filter Bar */}
        <div className="rounded-xl bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, description, village, cluster..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs"
            />
          </div>

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="ALL">All Departments</option>
            {MP_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="ALL">All Districts</option>
            {MP_DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={repeat}
            onChange={(e) => {
              setRepeat(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="ALL">All Types</option>
            <option value="repeat">Repeat Only</option>
            <option value="first">First-Time Only</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="similarity">Highest Similarity</option>
          </select>
        </div>

        {/* Status Quick Chips */}
        <div className="flex flex-wrap gap-2">
          {["ALL", "Open", "In Progress", "Closed - Unverified", "Reopened", "Resolved"].map(
            (st) => (
              <button
                key={st}
                onClick={() => {
                  setStatus(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  status === st
                    ? "bg-[#0F172A] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {st === "ALL" ? "All Statuses" : st}
              </button>
            )
          )}
        </div>

        {/* Table */}
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3 font-semibold">Grievance ID</th>
                  <th className="p-3 font-semibold">Description (PII Masked)</th>
                  <th className="p-3 font-semibold">Department / Category</th>
                  <th className="p-3 font-semibold">Location</th>
                  <th className="p-3 font-semibold">Date</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold">Group / Sim</th>
                  <th className="p-3 font-semibold">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      Loading grievances...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      No grievances match the selected filters.
                    </td>
                  </tr>
                ) : (
                  items.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-[#0F172A] whitespace-nowrap">
                        <div>{g.grievanceCode}</div>
                        <span
                          className={`inline-block mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            g.isRepeat
                              ? "bg-rose-50 text-rose-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {g.isRepeat ? `Repeat (${g.reopenCount}x)` : "First-Time"}
                        </span>
                      </td>
                      <td className="p-3 max-w-xs text-slate-700">
                        <p className="line-clamp-2">{g.maskedDescription}</p>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">
                          {g.department}
                        </div>
                        <div className="text-slate-500">{g.category}</div>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-medium text-slate-800">{g.district}</div>
                        <div className="text-slate-500">
                          {g.block} · {g.village}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap text-slate-500">
                        {new Date(g.submissionDate).toLocaleDateString("en-IN")}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                          {g.status}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-semibold text-[#2563EB]">
                          {g.repeatGroupId}
                        </div>
                        <div className="text-slate-500">
                          Sim: {g.similarityScore.toFixed(2)}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <Link
                          href={`/dashboard/grievances/${g.id}`}
                          className="inline-flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
                        >
                          <Eye className="w-3.5 h-3.5" /> Detail
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs">
            <span className="text-slate-600">
              Page {page} of {totalPages} ({total.toLocaleString()} records)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
