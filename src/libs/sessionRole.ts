import { cookies } from "next/headers";
import type { SessionRole } from "@/components/landing/AccountMenu";

/** Server-side: the signed-in role from the session cookies, or null for a visitor. */
export async function readSessionRole(): Promise<SessionRole | null> {
  const jar = await cookies();
  const hasToken = Boolean(jar.get("access_token")?.value || jar.get("refresh_token")?.value);
  const role = jar.get("user_type")?.value;
  return hasToken && (role === "admin" || role === "client") ? role : null;
}
