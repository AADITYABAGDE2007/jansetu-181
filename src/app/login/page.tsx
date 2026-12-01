"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  ArrowRight,
  UserCheck,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import { DEMO_USERS, UserRole } from "@/lib/domain-types";
import { useDemoSession } from "@/lib/auth-context";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const { loginAsRole } = useDemoSession();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>("department_officer");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError("Supabase Auth is not configured in .env.local.");
      return;
    }
    const { error: oauthErr } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (oauthErr) {
      setError(oauthErr.message);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError("Supabase Auth is not configured in .env.local.");
      setLoading(false);
      return;
    }

    try {
      if (mode === "signin") {
        const { error: authErr } = await sb.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authErr) {
          setError(authErr.message);
          setLoading(false);
          return;
        }
        router.push("/dashboard");
      } else {
        const { data, error: signUpErr } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim() || email.split("@")[0],
              role: selectedRole,
            },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          setLoading(false);
          return;
        }
        if (data.session) {
          router.push("/dashboard");
        } else {
          setMessage(
            "Account created! Check your email to confirm, or sign in if confirmation is disabled."
          );
          setLoading(false);
        }
      }
    } catch {
      setError("Authentication failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left: Production Supabase Auth (Sign In + Register) */}
        <div className="rounded-2xl bg-white border border-slate-200 p-7 space-y-5 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
              <ShieldCheck className="w-4 h-4" />
              <span>Supabase Production Authentication</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A] mt-1">
              {mode === "signin" ? "Officer Sign In" : "Register Officer Account"}
            </h1>
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
                setMessage(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                mode === "signin"
                  ? "bg-[#0F172A] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
                setMessage(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                mode === "signup"
                  ? "bg-[#0F172A] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Register
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-[11px] text-slate-400">
              or with official email
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Officer Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Er. Sunita Verma"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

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
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Assigned Role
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
            )}

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white py-3 text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {loading
                ? "Authenticating..."
                : mode === "signin"
                ? "Sign In to Workspace"
                : "Create Officer Account"}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-900">
              ← Back to Landing Page
            </Link>
          </div>
        </div>

        {/* Right: Quick Role Demo Access */}
        <div className="rounded-2xl bg-[#0F172A] text-white p-7 space-y-5 shadow-lg">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D9488] text-white font-bold text-sm">
              JS
            </span>
            <div>
              <div className="text-base font-bold">JanSetu AI</div>
              <div className="text-xs text-slate-400">Role-Based Access Preview</div>
            </div>
          </div>

          <h2 className="text-xl font-bold leading-tight">
            Instant Role-Based Demo Access
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Want to preview role-specific views without registering? Select any
            official role below:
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
      </div>
    </div>
  );
}
