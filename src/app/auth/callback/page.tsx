"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Completing Google sign-in...");

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      router.replace("/login");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    const finishAuth = async () => {
      try {
        if (code) {
          const { error } = await sb.auth.exchangeCodeForSession(code);
          if (error) {
            setStatus(`Sign-in error: ${error.message}`);
            setTimeout(() => router.replace("/login"), 2000);
            return;
          }
        } else {
          await sb.auth.getSession();
        }
        router.replace("/dashboard");
      } catch {
        router.replace("/login");
      }
    };

    finishAuth();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-slate-600">
      {status}
    </div>
  );
}
