"use client";

import { useState } from "react";
import { DEMO_USERS, DemoUser, UserRole } from "./domain-types";

const STORAGE_KEY = "jansetu_demo_user";

function readInitialUser(): DemoUser {
  if (typeof window === "undefined") return DEMO_USERS[0];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoUser;
  } catch {
    // ignore storage errors
  }
  return DEMO_USERS[0];
}

export function useDemoSession() {
  const [user, setUser] = useState<DemoUser | null>(() => readInitialUser());

  const loginAsRole = (role: UserRole) => {
    const found = DEMO_USERS.find((u) => u.role === role) ?? DEMO_USERS[0];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(found));
    setUser(found);
  };

  const loginCustom = (email: string, role: UserRole) => {
    const custom: DemoUser = {
      id: `USR-${Date.now()}`,
      name: email.split("@")[0],
      email,
      role,
      roleLabel:
        DEMO_USERS.find((u) => u.role === role)?.roleLabel ?? "Officer",
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
    setUser(custom);
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return { user, ready: true, loginAsRole, loginCustom, logout };
}
