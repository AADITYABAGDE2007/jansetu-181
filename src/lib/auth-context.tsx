"use client";

import { useEffect, useState } from "react";
import { DEMO_USERS, DemoUser, UserRole } from "./domain-types";
import { getSupabaseBrowserClient } from "./supabase";

const STORAGE_KEY = "jansetu_demo_user";

export function useDemoSession() {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();

    const syncFromLocal = () => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          setUser(JSON.parse(raw) as DemoUser);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
      setReady(true);
    };

    if (!sb) {
      syncFromLocal();
      return;
    }

    sb.auth.getSession().then(({ data }) => {
      const session = data.session;
      if (session?.user) {
        const role =
          (session.user.user_metadata?.role as UserRole) || "department_officer";
        const roleLabel =
          DEMO_USERS.find((u) => u.role === role)?.roleLabel ??
          "Department Officer";
        setUser({
          id: session.user.id,
          name:
            (session.user.user_metadata?.full_name as string) ||
            session.user.email?.split("@")[0] ||
            "Officer",
          email: session.user.email ?? "",
          role,
          roleLabel,
        });
        setAccessToken(session.access_token);
        setReady(true);
      } else {
        syncFromLocal();
      }
    });

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const role =
          (session.user.user_metadata?.role as UserRole) || "department_officer";
        const roleLabel =
          DEMO_USERS.find((u) => u.role === role)?.roleLabel ??
          "Department Officer";
        setUser({
          id: session.user.id,
          name:
            (session.user.user_metadata?.full_name as string) ||
            session.user.email?.split("@")[0] ||
            "Officer",
          email: session.user.email ?? "",
          role,
          roleLabel,
        });
        setAccessToken(session.access_token);
      } else {
        setAccessToken(null);
        syncFromLocal();
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const loginAsRole = (role: UserRole) => {
    const found = DEMO_USERS.find((u) => u.role === role) ?? DEMO_USERS[0];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(found));
    setUser(found);
  };

  const logout = async () => {
    window.localStorage.removeItem(STORAGE_KEY);
    const sb = getSupabaseBrowserClient();
    if (sb) {
      await sb.auth.signOut();
    }
    setUser(null);
    setAccessToken(null);
  };

  return { user, accessToken, ready, loginAsRole, logout };
}
