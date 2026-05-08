import type { ModelOutput, ModelProvider } from "@prism/diff-engine";

export interface MvpModelRecord {
  provider: ModelProvider;
  displayName: string;
  model: string;
  invocationPath: string;
  invocationKind: "first-party" | "curated-fixture";
  config: Array<{
    label: string;
    value: string;
  }>;
  source: string;
}

export const mvpModelSet: MvpModelRecord[] = [
  {
    provider: "openai",
    displayName: "GPT-5.5",
    model: "gpt-5.5",
    invocationPath: "OpenAI Responses API /v1/responses",
    invocationKind: "first-party",
    config: [
      { label: "reasoning.effort", value: "xhigh" },
      { label: "max_output_tokens", value: "2,000" }
    ],
    source: "OpenAI model docs"
  },
  {
    provider: "anthropic",
    displayName: "Claude Opus 4.7",
    model: "claude-opus-4-7",
    invocationPath: "Anthropic Claude Messages API /v1/messages",
    invocationKind: "first-party",
    config: [
      { label: "thinking.type", value: "adaptive" },
      { label: "output_config.effort", value: "high" },
      { label: "max_tokens", value: "2,000" }
    ],
    source: "Anthropic model docs"
  },
  {
    provider: "google",
    displayName: "Gemini 3.1 Pro Preview",
    model: "gemini-3.1-pro-preview",
    invocationPath: "Google Gemini API generateContent",
    invocationKind: "first-party",
    config: [
      { label: "thinkingConfig.thinkingLevel", value: "high" },
      { label: "maxOutputTokens", value: "2,000" }
    ],
    source: "Google Gemini API docs"
  }
];

export interface OutputDisplayMetadata {
  displayName: string;
  model: string;
  invocationPath: string;
  invocationKind: "first-party" | "curated-fixture" | "unknown";
  config: Array<{
    label: string;
    value: string;
  }>;
}

export function describeModelOutput(provider: ModelProvider, output: ModelOutput | undefined): OutputDisplayMetadata {
  const record = mvpModelSet.find((candidate) => candidate.provider === provider);
  const model = output?.model ?? record?.model ?? "not returned";
  const metadata = readRecord(output?.metadata);
  const invocationPath = readString(metadata?.invocationPath);
  const invocationKind = readInvocationKind(metadata?.invocationKind);
  const config = readConfig(metadata?.config);

  if (invocationPath !== undefined || config.length > 0 || invocationKind !== "unknown") {
    return {
      displayName: record?.displayName ?? provider,
      model,
      invocationPath: invocationPath ?? record?.invocationPath ?? "Provider API",
      invocationKind,
      config
    };
  }

  if (output?.model === "flagship" || output?.model === undefined) {
    return {
      displayName: record?.displayName ?? provider,
      model: output?.model ?? model,
      invocationPath: "Curated seed fixture",
      invocationKind: "curated-fixture",
      config: [
        { label: "MVP target", value: record?.model ?? "pending" },
        { label: "1P capture", value: "pending" }
      ]
    };
  }

  return {
    displayName: record?.displayName ?? provider,
    model,
    invocationPath: record?.invocationPath ?? "Provider API",
    invocationKind: "unknown",
    config: record?.config ?? []
  };
}

function readRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : undefined;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function readInvocationKind(value: unknown): OutputDisplayMetadata["invocationKind"] {
  return value === "first-party" || value === "curated-fixture" ? value : "unknown";
}

function readConfig(value: unknown): OutputDisplayMetadata["config"] {
  const record = readRecord(value);
  if (record === undefined) return [];

  return Object.entries(record).flatMap(([label, rawValue]) => {
    if (rawValue === undefined || rawValue === null) return [];
    return [
      {
        label,
        value: String(rawValue)
      }
    ];
  });
}

