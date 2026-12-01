"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowRight, UserCheck } from "lucide-react";
import { DEMO_USERS, UserRole } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const { loginAsRole, loginCustom } = useDemoSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("state_admin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const sb = getSupabaseBrowserClient();
    if (sb) {
      const { error: authErr } = await sb.auth.signInWithPassword({
        email,
        password,
      });
      if (authErr) {
        setError(authErr.message);
        setLoading(false);
        return;
      }
    }
    loginCustom(email, selectedRole);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left: Role-Based 1-Click Demo Access */}
        <div className="rounded-2xl bg-[#0F172A] text-white p-7 space-y-5 shadow-lg">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D9488] text-white font-bold text-sm">
              JS
            </span>
            <div>
              <div className="text-base font-bold">JanSetu AI</div>
              <div className="text-xs text-slate-400">Local Demo Mode Access</div>
            </div>
          </div>

          <h1 className="text-2xl font-bold leading-tight">
            Select a Role for Instant Demo Access
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Explore role-tailored views across State Administration, Line
            Departments, District Collectors, and Data Analysts.
          </p>

          <div className="space-y-2.5">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  loginAsRole(u.role);
                  router.push("/dashboard");
                }}
                className="w-full rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3.5 text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#0D9488]" />
                    {u.roleLabel}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {u.name} · {u.department || u.district || "Statewide"}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Officer Credentials Login */}
        <div className="rounded-2xl bg-white border border-slate-200 p-7 space-y-5 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
              <ShieldCheck className="w-4 h-4" />
              <span>Supabase / Officer Sign In</span>
            </div>
            <h2 className="text-2xl font-bold text-[#0F172A] mt-1">
              Sign in to Workspace
            </h2>
          </div>

          <form onSubmit={handleSupabaseLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Official Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer@mp.gov.in"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              >
                {DEMO_USERS.map((u) => (
                  <option key={u.role} value={u.role}>
                    {u.roleLabel}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white py-3 text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-900">
              ← Back to Landing Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
