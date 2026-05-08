import { NextResponse } from "next/server";

import { requireWorkbenchAccess } from "../../../../lib/api-access";
import { getWorkbenchQuota } from "../../../../lib/local-rate-limit";
import { getPrismSession } from "../../../../lib/session";

export const runtime = "nodejs";

export async function GET() {
  const forbidden = await requireWorkbenchAccess();
  if (forbidden !== null) return forbidden;

  const session = await getPrismSession();
  if (session === null) {
    return NextResponse.json({ error: "User session required." }, { status: 403 });
  }

  return NextResponse.json({
    quota: await getWorkbenchQuota(session)
  });
}
