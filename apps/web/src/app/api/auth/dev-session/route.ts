import { NextResponse } from "next/server";

import { DEV_SESSION_COOKIE, isDevAuthMode } from "../../../../lib/session";

export const runtime = "nodejs";

interface DevSessionRequest {
  mode?: unknown;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as DevSessionRequest | null;
  const mode = isDevAuthMode(body?.mode) ? body.mode : "anonymous";
  const response = NextResponse.json({ mode });

  response.cookies.set(DEV_SESSION_COOKIE, mode, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });

  return response;
}
