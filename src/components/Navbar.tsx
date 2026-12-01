"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  TrendingUp,
  Layers,
  MapPin,
  FilePlus2,
  ShieldCheck,
  LogIn,
  LogOut,
  UserCheck,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview & Queue", icon: LayoutDashboard },
  { id: "alerts", label: "Alerts & Trends", icon: TrendingUp },
  { id: "clusters", label: "Root-Cause Clusters", icon: Layers },
  { id: "hotspots", label: "District Hotspots", icon: MapPin },
  { id: "intake", label: "Intake & Bulk CSV", icon: FilePlus2 },
  { id: "audit", label: "Governance Audit", icon: ShieldCheck },
];

interface NavbarProps {
  totalTickets: number;
  userEmail: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function Navbar({
  totalTickets,
  userEmail,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [active, setActive] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex flex-col h-full justify-between p-5 bg-[#0F172A] text-white">
      <div className="space-y-8">
        {/* Top-Left Brand */}
        <a
          href="#overview"
          onClick={() => {
            setActive("overview");
            setMobileOpen(false);
          }}
          className="flex items-center gap-3 px-1"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white font-extrabold text-base shadow-sm">
            181
          </span>
          <div className="leading-tight">
            <div className="text-lg font-bold tracking-tight text-white">
              JanSetu 181
            </div>
            <div className="text-[11px] text-slate-400">
              MP Officer Portal
            </div>
          </div>
        </a>

        {/* Vertical Navigation */}
        <nav className="space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Analytics Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => {
                  setActive(item.id);
                  setMobileOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>

      {/* Bottom Officer Account & Status */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <div className="px-3 py-2 rounded-xl bg-white/5 text-xs text-slate-300 flex items-center justify-between">
          <span>Active Complaints</span>
          <span className="font-bold text-white">{totalTickets}</span>
        </div>

        {userEmail ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
              <UserCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">{userEmail}</span>
            </div>
            <button
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/15 hover:bg-white/10 text-slate-200 py-2 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              onOpenAuth();
              setMobileOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white text-[#0F172A] hover:bg-slate-100 py-2.5 text-xs font-bold transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            Officer Sign In
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col border-r border-slate-800">
        {navContent}
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#0F172A] text-white px-4 h-14 flex items-center justify-between border-b border-white/10">
        <a href="#overview" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white font-extrabold text-sm">
            181
          </span>
          <span className="font-bold text-base">JanSetu 181</span>
        </a>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation"
          className="p-2 rounded-lg hover:bg-white/10"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-50 bg-black/50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-64 h-full"
          >
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
