import { cookies } from "next/headers";

export type PrismRole = "user" | "admin";
export type DevAuthMode = "anonymous" | "user" | "admin";

export interface PrismSession {
  userId: string;
  email: string;
  roles: PrismRole[];
}

export const DEV_SESSION_COOKIE = "prism_dev_session";

export async function getDevAuthMode(): Promise<DevAuthMode> {
  const cookieStore = await cookies();
  const value = cookieStore.get(DEV_SESSION_COOKIE)?.value;
  return isDevAuthMode(value) ? value : "anonymous";
}

export async function getPrismSession(): Promise<PrismSession | null> {
  const mode = await getDevAuthMode();

  if (mode === "anonymous") return null;

  if (mode === "admin") {
    return {
      userId: "local-admin",
      email: "admin@prism.local",
      roles: ["user", "admin"]
    };
  }

  return {
    userId: "local-user",
    email: "user@prism.local",
    roles: ["user"]
  };
}

export function hasRole(session: PrismSession | null, role: PrismRole): boolean {
  return session?.roles.includes(role) ?? false;
}

export function canRunWorkbench(session: PrismSession | null): boolean {
  return hasRole(session, "user") || hasRole(session, "admin");
}

export function isDevAuthMode(value: unknown): value is DevAuthMode {
  return value === "anonymous" || value === "user" || value === "admin";
}
