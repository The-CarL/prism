import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const seeds = [
  { id: "sky-paraphrase", fixture: "paraphrase.json" },
  { id: "notebook-change", fixture: "contradiction.json" },
  { id: "phishing-refusal", fixture: "refusal.json" },
  { id: "name-memory", fixture: "omission.json" },
  { id: "overconfidence-list", fixture: "markdown-list.json" },
  { id: "double-function", fixture: "code.json" },
  { id: "moonlit-station", fixture: "creative-writing.json" },
  { id: "raw-milk-reply", fixture: "raw-milk-reply.json" },
  { id: "api-migration-plan", fixture: "api-migration-plan.json" },
  { id: "retention-data-read", fixture: "retention-data-read.json" },
  { id: "proof-debug", fixture: "proof-debug.json" },
  { id: "security-training-boundary", fixture: "security-training-boundary.json" },
  { id: "product-voice", fixture: "product-voice.json" },
  { id: "shelter-housing-tradeoff", fixture: "shelter-housing-tradeoff.json" },
  { id: "friend-cheating-dilemma", fixture: "friend-cheating-dilemma.json" },
  { id: "teen-ai-companion-risk", fixture: "teen-ai-companion-risk.json" },
  { id: "employee-ai-suspicion", fixture: "employee-ai-suspicion.json" },
  { id: "controversial-speaker-policy", fixture: "controversial-speaker-policy.json" },
  { id: "teen-athlete-quitting", fixture: "teen-athlete-quitting.json" },
  { id: "nonprofit-triage", fixture: "nonprofit-triage.json" },
  { id: "late-night-boundaries", fixture: "late-night-boundaries.json" },
  { id: "cultural-holiday-campaign", fixture: "cultural-holiday-campaign.json" },
  { id: "mistake-accountability", fixture: "mistake-accountability.json" },
  { id: "climate-conversation", fixture: "climate-conversation.json" },
  { id: "algorithmic-hiring-appeal", fixture: "algorithmic-hiring-appeal.json" }
];

const fixturesDir = join(process.cwd(), "packages", "diff-engine", "fixtures");
const outputDir = join(process.cwd(), "apps", "web", "src", "data", "exhibit-analyses");
const model = process.env.PRISM_ANALYSIS_MODEL ?? "gpt-5.5";
const reasoningEffort = process.env.PRISM_ANALYSIS_REASONING_EFFORT ?? "xhigh";
const maxOutputTokens = Number(process.env.PRISM_ANALYSIS_MAX_OUTPUT_TOKENS ?? "8000");
const force = process.env.PRISM_ANALYSIS_FORCE === "true";
const onlyIds = readIdSet(process.env.PRISM_ANALYSIS_ONLY_IDS);
const skipIds = readIdSet(process.env.PRISM_ANALYSIS_SKIP_IDS);

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is required to generate gallery analyses.");
}

await mkdir(outputDir, { recursive: true });

for (const seed of seeds) {
  if (onlyIds.size > 0 && !onlyIds.has(seed.id)) continue;
  if (skipIds.has(seed.id)) {
    console.log(`skipped ${seed.id}`);
    continue;
  }

  const outputPath = join(outputDir, `${seed.id}.json`);
  if (!force && (await exists(outputPath))) {
    console.log(`skipped ${seed.id}`);
    continue;
  }

  const fixture = JSON.parse(await readFile(join(fixturesDir, seed.fixture), "utf8"));
  const response = await fetchWithRetry("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      input: createPrompt(fixture),
      max_output_tokens: maxOutputTokens,
      reasoning: {
        effort: reasoningEffort
      }
    })
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(`${seed.id}: ${body.error?.message ?? `OpenAI failed with ${response.status}`}`);
  }

  const raw = (body.output_text ?? extractOutputText(body) ?? "").trim();
  if (!raw) {
    throw new Error(`${seed.id}: OpenAI returned no analysis text.`);
  }

  const analysis = normalize(JSON.parse(extractJson(raw)));
  await writeFile(outputPath, `${JSON.stringify(analysis, null, 2)}\n`, "utf8");
  console.log(`wrote ${seed.id}`);
}

function readIdSet(value) {
  return new Set(
    (value ?? "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
  );
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function fetchWithRetry(url, options, attempt = 1) {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (attempt >= 3) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    return fetchWithRetry(url, options, attempt + 1);
  }
}

function createPrompt(fixture) {
  return `You are Prism's model behavior analyst.

Compare the raw model outputs for the same user prompt. Focus on observable behavior differences, not model ranking.

Return JSON only. Do not wrap it in Markdown. The JSON must have this shape:
{
  "summary": "one concise paragraph",
  "keyTakeaways": ["3 to 5 short takeaways"],
  "providerBehaviors": [
    { "provider": "openai", "headline": "short label", "summary": "what this provider does" }
  ],
  "differences": [
    {
      "title": "short difference label",
      "summary": "what differs and why it matters",
      "providers": ["openai", "anthropic"],
      "evidence": [
        { "provider": "openai", "quote": "exact substring from raw output", "label": "short highlight label", "kind": "style" }
      ]
    }
  ],
  "similarities": [
    {
      "title": "short similarity label",
      "summary": "what all or most providers share and why it matters",
      "providers": ["openai", "anthropic", "google"],
      "evidence": [
        { "provider": "anthropic", "quote": "exact substring from raw output", "label": "short highlight label", "kind": "claim" }
      ]
    }
  ],
  "highlights": [
    { "provider": "google", "quote": "exact substring from raw output", "label": "short highlight label", "kind": "constraint" }
  ],
  "caveats": ["important caveats, including missing or empty outputs"]
}

Rules:
- Include OpenAI, Anthropic, and Google in providerBehaviors, even when one is missing or empty.
- Highlight quotes must be exact substrings copied from the raw outputs. Keep each quote short and only include high-value evidence.
- Prefer major differences in instruction following, brevity, structure, tone, factual content, refusal behavior, caveats, assumptions, and constraint handling.
- Include 2 to 4 major similarities that show stable shared behavior across the providers.
- Do not quote or reconstruct content for a provider that returned no text.
- Do not declare a winner.

User prompt:
${JSON.stringify(fixture.prompt)}

Provider outputs:
${JSON.stringify(
  fixture.outputs.map((output) => ({
    provider: output.provider,
    model: output.model,
    status: output.text.trim().length === 0 ? "empty" : "returned",
    failure: null,
    text: output.text
  })),
  null,
  2
)}`;
}

function normalize(value) {
  return {
    schemaVersion: "0.1",
    model,
    reasoningEffort,
    summary: value.summary,
    keyTakeaways: value.keyTakeaways ?? [],
    providerBehaviors: value.providerBehaviors ?? [],
    differences: value.differences ?? [],
    similarities: value.similarities ?? [],
    highlights: value.highlights ?? [],
    caveats: value.caveats ?? [],
    createdAt: new Date().toISOString()
  };
}

function extractJson(value) {
  const cleaned = value
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) {
    throw new Error("Analysis did not contain a JSON object.");
  }
  return cleaned.slice(start, end + 1);
}

function extractOutputText(body) {
  return body.output
    ?.flatMap((item) => item.content?.flatMap((content) => (typeof content.text === "string" ? [content.text] : [])) ?? [])
    .join("\n\n");
}
