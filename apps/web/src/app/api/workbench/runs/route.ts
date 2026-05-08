import { NextResponse } from "next/server";

import { requireWorkbenchAccess } from "../../../../lib/api-access";
import { listWorkbenchRuns } from "../../../../lib/local-runs";

export const runtime = "nodejs";

export async function GET() {
  const forbidden = await requireWorkbenchAccess();
  if (forbidden !== null) return forbidden;

  return NextResponse.json({
    runs: await listWorkbenchRuns()
  });
}
