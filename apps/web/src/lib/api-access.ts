import { NextResponse } from "next/server";

import { canRunWorkbench, getPrismSession, hasRole } from "./session";

export async function requireWorkbenchAccess() {
  const session = await getPrismSession();

  if (canRunWorkbench(session)) return null;

  return NextResponse.json({ error: "User session required." }, { status: 403 });
}

export async function requireAdminAccess() {
  const session = await getPrismSession();

  if (hasRole(session, "admin")) return null;

  return NextResponse.json({ error: "Admin role required." }, { status: 403 });
}
