"use client";

import { ShieldCheck, ArrowUpRight, MapPin, PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#141210] text-white border-t border-white/10 pt-20 pb-14 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Top Operational Directory Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-12 border-b border-white/15">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5C518]">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Public Service Management Department · CM Helpline 181</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              JanSetu 181 — Grievance Root-Cause Command Portal
            </h2>
          </div>

          <a
            href="#intake"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F5C518] hover:bg-[#ffd43b] text-[#141210] px-6 py-3 text-sm font-bold transition-colors shrink-0 self-start lg:self-auto"
          >
            Log or Import Grievances
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Main 4-Column Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 py-14 border-b border-white/15">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C518] text-[#141210] font-extrabold text-xl">
                181
              </span>
              <div>
                <div className="text-2xl font-extrabold tracking-tight text-white">
                  JanSetu 181
                </div>
                <div className="text-xs text-white/60">
                  MP Shadow Pilot · 5 Districts
                </div>
              </div>
            </div>
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Operational workspace for identifying recurring service-delivery
              failures, tracking premature closures, and closing preventive
              interventions.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#F5C518]">
              <ShieldCheck className="w-4 h-4" />
              <span>Citizen identities automatically redacted</span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-white">Workspace</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <a href="#overview" className="hover:text-[#F5C518] transition-colors">
                  Action Queue
                </a>
              </li>
              <li>
                <a href="#alerts" className="hover:text-[#F5C518] transition-colors">
                  Alerts &amp; Trends
                </a>
              </li>
              <li>
                <a href="#clusters" className="hover:text-[#F5C518] transition-colors">
                  Root-Cause Clusters
                </a>
              </li>
              <li>
                <a href="#hotspots" className="hover:text-[#F5C518] transition-colors">
                  District Hotspots
                </a>
              </li>
              <li>
                <a href="#intake" className="hover:text-[#F5C518] transition-colors">
                  Grievance Intake
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white">Active Pilot Districts</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F5C518] shrink-0" />
                <span>Indore &amp; Bhopal</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F5C518] shrink-0" />
                <span>Jabalpur &amp; Gwalior</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F5C518] shrink-0" />
                <span>Rewa</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white">Line Departments</h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>Water Supply (PHE)</li>
              <li>Electricity (DISCOM)</li>
              <li>Municipal &amp; Sanitation</li>
              <li>Revenue &amp; Land Records</li>
              <li>Food &amp; Civil Supplies</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-white/55">
          <div>
            © {new Date().getFullYear()} JanSetu 181 · Madhya Pradesh Grievance
            Intelligence
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <span>Privacy Protected</span>
            <span>Consent-Only Voice</span>
            <span>Officer-Reviewed Decisions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
