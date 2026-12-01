"use client";

import { ShieldCheck, ArrowUpRight, MapPin, PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-white pt-16 pb-10 px-4 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-10 border-b border-white/10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Public Service Management Department · CM Helpline 181</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              JanSetu 181 — Grievance Root-Cause Command Portal
            </h2>
          </div>

          <a
            href="#intake"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white px-5 py-3 text-sm font-semibold transition-colors shrink-0 self-start lg:self-auto"
          >
            Log or Import Grievances
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-10 border-b border-white/10">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white font-extrabold text-base">
                181
              </span>
              <div>
                <div className="text-lg font-bold text-white">JanSetu 181</div>
                <div className="text-xs text-slate-400">
                  MP Shadow Pilot · 5 Districts
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Operational workspace for identifying recurring service-delivery
              failures, tracking premature closures, and closing preventive
              interventions.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Citizen identities automatically redacted</span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white">Workspace</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <a href="#overview" className="hover:text-white transition-colors">
                  Action Queue
                </a>
              </li>
              <li>
                <a href="#alerts" className="hover:text-white transition-colors">
                  Alerts &amp; Trends
                </a>
              </li>
              <li>
                <a href="#clusters" className="hover:text-white transition-colors">
                  Root-Cause Clusters
                </a>
              </li>
              <li>
                <a href="#hotspots" className="hover:text-white transition-colors">
                  District Hotspots
                </a>
              </li>
              <li>
                <a href="#intake" className="hover:text-white transition-colors">
                  Grievance Intake
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white">Active Pilot Districts</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Indore &amp; Bhopal</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Jabalpur &amp; Gwalior</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Rewa</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white">Line Departments</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Water Supply (PHE)</li>
              <li>Electricity (DISCOM)</li>
              <li>Municipal &amp; Sanitation</li>
              <li>Revenue &amp; Land Records</li>
              <li>Food &amp; Civil Supplies</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            © {new Date().getFullYear()} JanSetu 181 · Madhya Pradesh Grievance
            Intelligence
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <span>Privacy Protected</span>
            <span>Consent-Only Voice</span>
            <span>Officer-Reviewed Decisions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
