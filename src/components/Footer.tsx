"use client";

import { ShieldCheck, ArrowUpRight, MapPin, PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#141210] text-white border-t border-white/10 pt-24 pb-14 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Top Editorial Callout */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-16 border-b border-white/15">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#F5C518]">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>CM Helpline 181 · Public Service Management</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Fewer Repeat Complaints. Faster Ground-Level Fixes.
            </h2>
            <p className="text-base text-white/70 leading-relaxed">
              Turning citizen feedback in Hindi and English into clear,
              actionable root-cause insights for department officers across
              Madhya Pradesh.
            </p>
          </div>

          <a
            href="#intake"
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#F5C518] hover:bg-[#ffd43b] text-[#141210] px-7 py-4 text-sm font-bold transition-colors shrink-0"
          >
            Check a Complaint Now
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Main 4-Column Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 py-14 border-b border-white/15">
          {/* Brand Summary */}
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
                  Root-Cause Intelligence Platform
                </div>
              </div>
            </div>
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Built to help departments spot recurring civic issues early,
              prevent incomplete ticket closures, and track real solutions.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#F5C518]">
              <ShieldCheck className="w-4 h-4" />
              <span>Citizen identities automatically protected</span>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-white">Explore</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <a href="#overview" className="hover:text-[#F5C518] transition-colors">
                  Overview
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#F5C518] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#clusters" className="hover:text-[#F5C518] transition-colors">
                  Recurring Problems
                </a>
              </li>
              <li>
                <a href="#hotspots" className="hover:text-[#F5C518] transition-colors">
                  District Hotspots
                </a>
              </li>
              <li>
                <a href="#intake" className="hover:text-[#F5C518] transition-colors">
                  Check a Complaint
                </a>
              </li>
            </ul>
          </div>

          {/* Pilot Districts */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white">Pilot Districts</h4>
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

          {/* Departments */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white">Departments Covered</h4>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>Water Supply (PHE)</li>
              <li>Electricity (DISCOM)</li>
              <li>Municipal &amp; Sanitation</li>
              <li>Revenue &amp; Land Records</li>
              <li>Food &amp; Civil Supplies</li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Trust Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/55">
          <div>
            © {new Date().getFullYear()} JanSetu 181 · Madhya Pradesh Grievance
            Intelligence
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <span>Privacy Protected</span>
            <span>Consent-Based Voice</span>
            <span>Officer-Reviewed Decisions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
