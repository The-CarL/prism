import {
  createModelRegistryDraft,
  modelRegistryConfidences,
  modelRegistryStatuses,
  registryProviders,
  type ModelRegistryConfidence,
  type ModelRegistryStatus,
  type RegistryProvider
} from "@prism/model-registry";
import { NextResponse } from "next/server";

import { requireAdminAccess } from "../../../../lib/api-access";
import { listModelDrafts, saveModelDraft } from "../../../../lib/local-admin-store";

export const runtime = "nodejs";

interface CreateModelDraftRequest {
  provider?: unknown;
  model?: unknown;
  displayName?: unknown;
  status?: unknown;
  confidence?: unknown;
  reason?: unknown;
}

export async function GET() {
  const forbidden = await requireAdminAccess();
  if (forbidden !== null) return forbidden;

  return NextResponse.json({
    drafts: await listModelDrafts()
  });
}

export async function POST(request: Request) {
  const forbidden = await requireAdminAccess();
  if (forbidden !== null) return forbidden;

  const body = (await request.json().catch(() => null)) as CreateModelDraftRequest | null;
  const provider = typeof body?.provider === "string" && isRegistryProvider(body.provider) ? body.provider : null;
  const model = typeof body?.model === "string" ? body.model.trim() : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const status =
    typeof body?.status === "string" && isRegistryStatus(body.status) ? body.status : "candidate";
  const confidence =
    typeof body?.confidence === "string" && isRegistryConfidence(body.confidence) ? body.confidence : "medium";
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (provider === null || model.length === 0 || displayName.length === 0) {
    return NextResponse.json({ error: "provider, model, and displayName are required." }, { status: 400 });
  }

  const draft = await saveModelDraft(
    createModelRegistryDraft({
      provider,
      model,
      displayName,
      status,
      confidence,
      reason
    })
  );

  return NextResponse.json({ draft }, { status: 201 });
}

function isRegistryProvider(value: string): value is RegistryProvider {
  return registryProviders.includes(value as RegistryProvider);
}

function isRegistryStatus(value: string): value is ModelRegistryStatus {
  return modelRegistryStatuses.includes(value as ModelRegistryStatus);
}

function isRegistryConfidence(value: string): value is ModelRegistryConfidence {
  return modelRegistryConfidences.includes(value as ModelRegistryConfidence);
}
