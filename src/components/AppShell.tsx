"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  CopyCheck,
  BrainCircuit,
  Map,
  Lightbulb,
  ClipboardCheck,
  TrendingDown,
  Bell,
  Upload,
  FileDown,
  Plug,
  Users,
  ScrollText,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldAlert,
} from "lucide-react";
import { useDemoSession } from "@/lib/auth-context";
import { DEMO_USERS, UserRole } from "@/lib/domain-types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/grievances", label: "Grievance Explorer", icon: Search },
  { href: "/dashboard/repeat-detection", label: "Repeat Detection", icon: CopyCheck },
  { href: "/dashboard/root-causes", label: "Root-Cause Intelligence", icon: BrainCircuit },
  { href: "/dashboard/geography", label: "Geographic Intelligence", icon: Map },
  { href: "/dashboard/recommendations", label: "Preventive Recommendations", icon: Lightbulb },
  { href: "/dashboard/actions", label: "Action Tracker", icon: ClipboardCheck },
  { href: "/dashboard/impact", label: "Prevention Impact", icon: TrendingDown },
  { href: "/dashboard/alerts", label: "Alerts", icon: Bell },
  { href: "/dashboard/import", label: "Data Import", icon: Upload },
  { href: "/dashboard/reports", label: "Reports", icon: FileDown },
  { href: "/dashboard/integrations", label: "Integration Settings", icon: Plug },
  { href: "/dashboard/users", label: "User Management", icon: Users },
  { href: "/dashboard/audit", label: "Audit Logs", icon: ScrollText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, loginAsRole, logout } = useDemoSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-slate-500">
        Verifying officer session...
      </div>
    );
  }

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#0F172A] text-white">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D9488] text-white font-bold text-sm">
            JS
          </span>
          <div>
            <div className="text-sm font-bold tracking-tight">JanSetu AI</div>
            <div className="text-[11px] text-slate-400">MP Governance Lab</div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-2">
        <div className="text-[11px] text-slate-400 px-1">Switch Demo Role</div>
        <select
          value={user?.role ?? "state_admin"}
          onChange={(e) => loginAsRole(e.target.value as UserRole)}
          className="w-full rounded-lg bg-slate-800 border border-slate-700 text-xs text-white px-2.5 py-2"
        >
          {DEMO_USERS.map((u) => (
            <option key={u.role} value={u.role}>
              {u.roleLabel}
            </option>
          ))}
        </select>

        <button
          onClick={() => {
            logout();
            router.push("/login");
          }}
          className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 py-1.5 text-xs font-medium cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-50 bg-black/50"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-64 h-full">
            {sidebarBody}
          </div>
        </div>
      )}

      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        {/* Top Operational Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#0F172A] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-800">
              <ShieldAlert className="w-3.5 h-3.5" />
              DEMO DATA · LOCAL DEMO MODE
            </span>
            {user && (
              <div className="text-right hidden md:block">
                <div className="text-xs font-semibold text-[#0F172A]">
                  {user.name}
                </div>
                <div className="text-[11px] text-slate-500">{user.roleLabel}</div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
