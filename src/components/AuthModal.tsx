"use client";

import { useState } from "react";
import { X, Lock, Mail, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError("Authentication is not configured.");
      setLoading(false);
      return;
    }

    try {
      if (mode === "signin") {
        const { error: signInErr } = await sb.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(
            signInErr.message.includes("Email not confirmed")
              ? "Please confirm your email first, or disable 'Confirm email' in Supabase Auth → Providers → Email for instant login."
              : signInErr.message
          );
        } else {
          onClose();
        }
      } else {
        const { data, error: signUpErr } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { role: "department_officer" },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
        } else if (data.session) {
          onClose();
        } else {
          setMessage(
            "Officer account created! Check your email inbox to confirm, or disable 'Confirm email' in Supabase Auth settings for instant sign-in."
          );
        }
      }
    } catch {
      setError("Authentication request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white text-[#0F172A] p-7 shadow-2xl border border-slate-200 space-y-5"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold text-[#2563EB]">
              Department Officer Access
            </div>
            <h3 className="text-2xl font-bold mt-0.5">
              {mode === "signin" ? "Officer Sign In" : "Create Officer Account"}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setMessage(null);
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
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
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === "signup"
                ? "bg-[#0F172A] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-black/65 mb-1">
              Official Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-black/40 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer@mp.gov.in"
                className="w-full rounded-xl border border-black/15 bg-white pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A141D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-black/65 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-black/40 absolute left-3.5 top-3" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-black/15 bg-white pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A141D]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-2.5 text-black/45 hover:text-black cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl bg-green-50 border border-green-200 px-3 py-2 text-xs text-green-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white py-3 text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
              ? "Sign In"
              : "Create Officer Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
