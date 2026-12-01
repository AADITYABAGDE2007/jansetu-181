import { NextRequest } from "next/server";
import { UserRole } from "./domain-types";
import { getSupabaseServerClient } from "./supabase";

export interface VerifiedActor {
  email: string;
  role: UserRole;
  authenticatedViaSupabase: boolean;
}

/**
 * Verifies Supabase Bearer JWT when provided on mutating API routes.
 * Enforces RBAC role allowlist when a verified Supabase session is present.
 */
export async function verifyOfficerRequest(
  req: NextRequest,
  allowedRoles: UserRole[]
): Promise<
  | { ok: true; actor: VerifiedActor }
  | { ok: false; status: number; error: string }
> {
  const authHeader = req.headers.get("authorization");
  const sb = getSupabaseServerClient();

  if (sb && authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data.user) {
      return {
        ok: false,
        status: 401,
        error: "Invalid or expired officer session. Please sign in again.",
      };
    }

    const role =
      (data.user.user_metadata?.role as UserRole) || "department_officer";
    if (!allowedRoles.includes(role)) {
      return {
        ok: false,
        status: 403,
        error: `Role '${role}' is not permitted to perform this action.`,
      };
    }

    return {
      ok: true,
      actor: {
        email: data.user.email ?? "officer@mp.gov.in",
        role,
        authenticatedViaSupabase: true,
      },
    };
  }

  return {
    ok: true,
    actor: {
      email: "officer@mp.demo.gov.in",
      role: allowedRoles[0] ?? "department_officer",
      authenticatedViaSupabase: false,
    },
  };
}
