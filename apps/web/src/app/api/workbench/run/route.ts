import { compareOutputs } from "@prism/diff-engine";
import type { ModelOutput } from "@prism/diff-engine";
import { runProviderSet } from "@prism/providers";
import { NextResponse } from "next/server";

import { analyzeComparisonWithOpenAI } from "../../../../lib/ai-analysis";
import { requireWorkbenchAccess } from "../../../../lib/api-access";
import { consumeWorkbenchQuota } from "../../../../lib/local-rate-limit";
import { saveWorkbenchRun } from "../../../../lib/local-runs";
import { getPrismSession } from "../../../../lib/session";

export const runtime = "nodejs";

const MAX_PROMPT_LENGTH = 4000;
const DEFAULT_MAX_OUTPUT_TOKENS = 2000;

interface WorkbenchRunRequest {
  prompt?: unknown;
}

export async function POST(request: Request) {
  const forbidden = await requireWorkbenchAccess();
  if (forbidden !== null) return forbidden;

  const session = await getPrismSession();
  if (session === null) {
    return NextResponse.json({ error: "User session required." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as WorkbenchRunRequest | null;
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

  if (prompt.length === 0) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json({ error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.` }, { status: 400 });
  }

  const quotaResult = await consumeWorkbenchQuota(session);
  if (!quotaResult.allowed) {
    return NextResponse.json(
      {
        error: "Daily Workbench run limit reached.",
        quota: quotaResult.quota
      },
      { status: 429 }
    );
  }

  const result = await runProviderSet({
    prompt,
    maxOutputTokens: readMaxOutputTokens()
  });

  const outputs: ModelOutput[] = result.responses.map((response) => ({
    id: `${response.provider}-output`,
    provider: response.provider,
    model: response.model,
    text: response.text,
    ...(response.metadata === undefined ? {} : { metadata: response.metadata })
  }));

  const artifact =
    outputs.length >= 2
      ? compareOutputs({
          prompt,
          outputs
        })
      : null;
  const { analysis, failure: analysisFailure } =
    outputs.length > 0
      ? await analyzeComparisonWithOpenAI({
          prompt,
          outputs,
          failures: result.failures
        })
      : { analysis: null, failure: "At least one provider output is needed for AI analysis." };
  const savedRun =
    artifact === null
      ? null
      : await saveWorkbenchRun({
          prompt,
          artifact,
          failures: result.failures,
          analysis,
          analysisFailure
        });

  return NextResponse.json({
    artifact,
    analysis,
    analysisFailure,
    failures: result.failures,
    outputs,
    runId: savedRun?.id ?? null,
    quota: quotaResult.quota
  });
}

function readMaxOutputTokens(): number {
  const configured = Number(process.env.PRISM_MAX_OUTPUT_TOKENS);
  if (Number.isFinite(configured) && configured > 0) {
    return Math.min(Math.floor(configured), 4000);
  }

  return DEFAULT_MAX_OUTPUT_TOKENS;
}
