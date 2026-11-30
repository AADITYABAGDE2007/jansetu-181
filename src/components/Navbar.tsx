"use client";

import { useState } from "react";
import { ArrowRight, LogIn, LogOut, UserCheck } from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "alerts", label: "Alerts & Impact" },
  { id: "clusters", label: "Root Causes" },
  { id: "hotspots", label: "Districts" },
  { id: "intake", label: "Live Test" },
  { id: "audit", label: "Governance" },
];

interface NavbarProps {
  totalTickets: number;
  userEmail: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function Navbar({
  userEmail,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [active, setActive] = useState("overview");

  return (
    <header className="sticky top-0 z-50 bg-[#681219]/95 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href="#overview"
          onClick={() => setActive("overview")}
          className="flex items-center gap-3 shrink-0"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5C518] text-[#141210] font-extrabold text-lg">
            181
          </span>
          <div className="leading-tight">
            <div className="text-white text-xl font-extrabold tracking-tight">
              JanSetu
            </div>
            <div className="text-[11px] text-white/70 font-medium">
              CM Helpline Intelligence
            </div>
          </div>
        </a>

        {/* Clean Center Nav */}
        <nav className="hidden lg:flex items-center gap-1 rounded-full bg-black/20 p-1 border border-white/10">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActive(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#F5C518] text-[#141210] font-semibold"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Status + Auth + CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          {userEmail ? (
            <div className="flex items-center gap-2">
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/90">
                <UserCheck className="w-3.5 h-3.5 text-[#F5C518]" />
                <span className="max-w-[140px] truncate">{userEmail}</span>
              </span>
              <button
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 hover:border-white text-white px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 hover:border-white text-white px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-[#F5C518]" />
              <span>Officer Login</span>
            </button>
          )}
          <a
            href="#intake"
            onClick={() => setActive("intake")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5C518] hover:bg-[#ffd43b] text-[#141210] px-4 py-2 text-xs font-bold transition-colors"
          >
            Check Complaint
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
