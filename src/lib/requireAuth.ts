import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { verifyMobileToken } from "./mobileAuth";

export interface AuthUser {
  id: string;
  name?: string;
  email?: string;
  role?: string;
}

/**
 * Unified auth: tries NextAuth cookie session first, then mobile Bearer token.
 * Returns the authenticated user or null.
 */
export async function getAuthUser(request?: NextRequest): Promise<AuthUser | null> {
  // 1. Try NextAuth cookie session (web)
  try {
    const session = await auth();
    if (session?.user) {
      return {
        id: (session.user as { id?: string }).id || "",
        name: session.user.name || undefined,
        email: session.user.email || undefined,
        role: (session.user as { role?: string }).role || undefined,
      };
    }
  } catch {
    // Not on a web route or no session
  }

  // 2. Try mobile Bearer token
  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const payload = await verifyMobileToken(token);
      if (payload) {
        return {
          id: payload.id,
          name: payload.name,
          email: payload.email,
          role: payload.role,
        };
      }
    }
  }

  return null;
}
