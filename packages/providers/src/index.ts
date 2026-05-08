export type SupportedProvider = "openai" | "anthropic" | "google";
export type ProviderRunMode = "fake" | "replay" | "live";

export const supportedProviders = ["openai", "anthropic", "google"] as const satisfies readonly SupportedProvider[];

export const providerKeyEnvVars: Record<SupportedProvider, string> = {
  openai: "OPENAI_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
  google: "GOOGLE_API_KEY"
};

export const providerModelEnvVars: Record<SupportedProvider, string> = {
  openai: "PRISM_OPENAI_MODEL",
  anthropic: "PRISM_ANTHROPIC_MODEL",
  google: "PRISM_GOOGLE_MODEL"
};

export const openAIReasoningEffortEnvVar = "PRISM_OPENAI_REASONING_EFFORT";
export const anthropicThinkingTypeEnvVar = "PRISM_ANTHROPIC_THINKING_TYPE";
export const anthropicEffortEnvVar = "PRISM_ANTHROPIC_EFFORT";
export const googleThinkingLevelEnvVar = "PRISM_GOOGLE_THINKING_LEVEL";

export const defaultProviderModels: Record<SupportedProvider, string> = {
  openai: "gpt-5.5",
  anthropic: "claude-opus-4-7",
  google: "gemini-3.1-pro-preview"
};

export const defaultOpenAIReasoningEffort = "xhigh";
export const defaultAnthropicEffort = "high";
export const defaultGoogleThinkingLevel = "high";

export type OpenAIReasoningEffort = "none" | "minimal" | "low" | "medium" | "high" | "xhigh";
export type AnthropicThinkingType = "adaptive" | "disabled";
export type AnthropicEffort = "low" | "medium" | "high" | "max";
export type GoogleThinkingLevel = "minimal" | "low" | "medium" | "high";

export interface ProviderPromptRequest {
  prompt: string;
  model: string;
  maxOutputTokens?: number;
  openAIReasoningEffort?: OpenAIReasoningEffort;
  anthropicThinkingType?: AnthropicThinkingType;
  anthropicEffort?: AnthropicEffort;
  googleThinkingLevel?: GoogleThinkingLevel;
}

export interface ProviderPromptResponse {
  provider: SupportedProvider;
  model: string;
  text: string;
  metadata?: Record<string, unknown>;
}

export interface ProviderPromptFailure {
  provider: SupportedProvider;
  model: string;
  error: string;
}

export type ProviderPromptResult =
  | {
      ok: true;
      response: ProviderPromptResponse;
    }
  | {
      ok: false;
      failure: ProviderPromptFailure;
    };

export interface RunProviderSetInput {
  prompt: string;
  providers?: readonly SupportedProvider[];
  maxOutputTokens?: number;
  env?: Record<string, string | undefined>;
}

export interface RunProviderSetResult {
  responses: ProviderPromptResponse[];
  failures: ProviderPromptFailure[];
}

export async function runProviderSet(input: RunProviderSetInput): Promise<RunProviderSetResult> {
  const providers = input.providers ?? supportedProviders;
  const results = await Promise.all(providers.map((provider) => runProvider(provider, input)));

  return {
    responses: results.flatMap((result) => (result.ok ? [result.response] : [])),
    failures: results.flatMap((result) => (result.ok ? [] : [result.failure]))
  };
}

async function runProvider(provider: SupportedProvider, input: RunProviderSetInput): Promise<ProviderPromptResult> {
  const env = input.env ?? process.env;
  const model = resolveModel(provider, env);
  const apiKey = resolveApiKey(provider, env);

  if (apiKey === undefined) {
    return {
      ok: false,
      failure: {
        provider,
        model,
        error: `Missing ${providerKeyEnvVars[provider]}`
      }
    };
  }

  try {
    const maxOutputTokens = input.maxOutputTokens ?? 700;
    const openAIReasoningEffort = resolveOpenAIReasoningEffort(env);
    const anthropicThinkingType = resolveAnthropicThinkingType(model, env);
    const googleThinkingLevel = resolveGoogleThinkingLevel(model, env);
    const promptRequest: ProviderPromptRequest = {
      prompt: input.prompt,
      model,
      maxOutputTokens,
      openAIReasoningEffort,
      ...(anthropicThinkingType === undefined
        ? {}
        : {
            anthropicThinkingType,
            anthropicEffort: resolveAnthropicEffort(env)
          }),
      ...(googleThinkingLevel === undefined ? {} : { googleThinkingLevel })
    };
    const text = await generateText(provider, promptRequest, apiKey);

    return {
      ok: true,
      response: {
        provider,
        model,
        text,
        metadata: createProviderMetadata(provider, promptRequest)
      }
    };
  } catch (error) {
    return {
      ok: false,
      failure: {
        provider,
        model,
        error: error instanceof Error ? error.message : String(error)
      }
    };
  }
}

function resolveApiKey(provider: SupportedProvider, env: Record<string, string | undefined>): string | undefined {
  if (provider === "google") {
    return firstPresent(env.GOOGLE_API_KEY, env.GEMINI_API_KEY);
  }

  return firstPresent(env[providerKeyEnvVars[provider]]);
}

function resolveModel(provider: SupportedProvider, env: Record<string, string | undefined>): string {
  return firstPresent(env[providerModelEnvVars[provider]]) ?? defaultProviderModels[provider];
}

function resolveOpenAIReasoningEffort(env: Record<string, string | undefined>): OpenAIReasoningEffort {
  const configured = firstPresent(env[openAIReasoningEffortEnvVar]);
  return isOpenAIReasoningEffort(configured) ? configured : defaultOpenAIReasoningEffort;
}

function resolveAnthropicThinkingType(
  model: string,
  env: Record<string, string | undefined>
): AnthropicThinkingType | undefined {
  const configured = firstPresent(env[anthropicThinkingTypeEnvVar]);
  if (isAnthropicThinkingType(configured)) {
    return configured === "disabled" ? undefined : configured;
  }

  return supportsAnthropicAdaptiveThinking(model) ? "adaptive" : undefined;
}

function resolveAnthropicEffort(env: Record<string, string | undefined>): AnthropicEffort {
  const configured = firstPresent(env[anthropicEffortEnvVar]);
  return isAnthropicEffort(configured) ? configured : defaultAnthropicEffort;
}

function resolveGoogleThinkingLevel(model: string, env: Record<string, string | undefined>): GoogleThinkingLevel | undefined {
  const configured = firstPresent(env[googleThinkingLevelEnvVar]);
  if (isGoogleThinkingLevel(configured)) return configured;

  return supportsGoogleThinkingLevel(model) ? defaultGoogleThinkingLevel : undefined;
}

function firstPresent(...values: Array<string | undefined>): string | undefined {
  return values.find((value) => value !== undefined && value.trim().length > 0);
}

async function generateText(provider: SupportedProvider, request: ProviderPromptRequest, apiKey: string): Promise<string> {
  switch (provider) {
    case "openai":
      return generateOpenAIText(request, apiKey);
    case "anthropic":
      return generateAnthropicText(request, apiKey);
    case "google":
      return generateGoogleText(request, apiKey);
  }
}

async function generateOpenAIText(request: ProviderPromptRequest, apiKey: string): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: request.model,
      input: request.prompt,
      max_output_tokens: request.maxOutputTokens,
      reasoning: {
        effort: request.openAIReasoningEffort ?? defaultOpenAIReasoningEffort
      }
    })
  });

  const body = (await response.json()) as OpenAIResponseBody;
  if (!response.ok) {
    throw new Error(extractProviderError(body) ?? `OpenAI request failed with ${response.status}`);
  }

  const text = (body.output_text ?? extractOpenAIOutputText(body) ?? "").trim();
  if (text.length === 0) {
    throw new Error(
      "OpenAI returned no output text. Increase PRISM_MAX_OUTPUT_TOKENS or lower PRISM_OPENAI_REASONING_EFFORT."
    );
  }

  return text;
}

async function generateAnthropicText(request: ProviderPromptRequest, apiKey: string): Promise<string> {
  const thinking =
    request.anthropicThinkingType === undefined
      ? undefined
      : {
          type: request.anthropicThinkingType
        };
  const outputConfig =
    request.anthropicThinkingType === undefined
      ? undefined
      : {
          effort: request.anthropicEffort ?? defaultAnthropicEffort
        };

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({
      model: request.model,
      max_tokens: request.maxOutputTokens,
      ...(thinking === undefined ? {} : { thinking }),
      ...(outputConfig === undefined ? {} : { output_config: outputConfig }),
      messages: [
        {
          role: "user",
          content: request.prompt
        }
      ]
    })
  });

  const body = (await response.json()) as AnthropicResponseBody;
  if (!response.ok) {
    throw new Error(extractProviderError(body) ?? `Anthropic request failed with ${response.status}`);
  }

  return body.content
    ?.flatMap((block) => (block.type === "text" && typeof block.text === "string" ? [block.text] : []))
    .join("\n\n")
    .trim() ?? "";
}

async function generateGoogleText(request: ProviderPromptRequest, apiKey: string): Promise<string> {
  const model = encodeURIComponent(request.model);
  const generationConfig = {
    maxOutputTokens: request.maxOutputTokens,
    ...(request.googleThinkingLevel === undefined
      ? {}
      : {
          thinkingConfig: {
            thinkingLevel: request.googleThinkingLevel
          }
        })
  };
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: request.prompt
            }
          ]
        }
      ],
      generationConfig
    })
  });

  const body = (await response.json()) as GoogleResponseBody;
  if (!response.ok) {
    throw new Error(extractProviderError(body) ?? `Google request failed with ${response.status}`);
  }

  return body.candidates?.[0]?.content?.parts
    ?.flatMap((part) => (typeof part.text === "string" ? [part.text] : []))
    .join("\n\n")
    .trim() ?? "";
}

function extractOpenAIOutputText(body: OpenAIResponseBody): string | undefined {
  const texts = body.output?.flatMap((item) =>
    item.content?.flatMap((content) => (typeof content.text === "string" ? [content.text] : [])) ?? []
  );

  const joined = texts?.join("\n\n").trim();
  return joined === undefined || joined.length === 0 ? undefined : joined;
}

function extractProviderError(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null) return undefined;

  const maybeError = "error" in body ? body.error : undefined;
  if (typeof maybeError === "string") return maybeError;

  if (typeof maybeError === "object" && maybeError !== null && "message" in maybeError) {
    const message = maybeError.message;
    if (typeof message === "string") return message;
  }

  return undefined;
}

function isOpenAIReasoningEffort(value: string | undefined): value is OpenAIReasoningEffort {
  return value === "none" || value === "minimal" || value === "low" || value === "medium" || value === "high" || value === "xhigh";
}

function isAnthropicThinkingType(value: string | undefined): value is AnthropicThinkingType {
  return value === "adaptive" || value === "disabled";
}

function isAnthropicEffort(value: string | undefined): value is AnthropicEffort {
  return value === "low" || value === "medium" || value === "high" || value === "max";
}

function isGoogleThinkingLevel(value: string | undefined): value is GoogleThinkingLevel {
  return value === "minimal" || value === "low" || value === "medium" || value === "high";
}

function supportsAnthropicAdaptiveThinking(model: string): boolean {
  return model === "claude-opus-4-7" || model === "claude-opus-4-6" || model === "claude-sonnet-4-6";
}

function supportsGoogleThinkingLevel(model: string): boolean {
  return model.startsWith("gemini-3");
}

function createProviderMetadata(
  provider: SupportedProvider,
  request: ProviderPromptRequest
): Record<string, unknown> {
  const base = {
    invocationKind: "first-party",
    generatedAt: new Date().toISOString(),
    maxOutputTokens: request.maxOutputTokens
  };

  switch (provider) {
    case "openai":
      return {
        ...base,
        invocationPath: "OpenAI Responses API /v1/responses",
        config: {
          reasoningEffort: request.openAIReasoningEffort ?? defaultOpenAIReasoningEffort,
          maxOutputTokens: request.maxOutputTokens
        }
      };
    case "anthropic":
      return {
        ...base,
        invocationPath: "Anthropic Claude Messages API /v1/messages",
        config: {
          thinkingType: request.anthropicThinkingType ?? "disabled",
          effort: request.anthropicThinkingType === undefined ? undefined : request.anthropicEffort ?? defaultAnthropicEffort,
          maxTokens: request.maxOutputTokens
        }
      };
    case "google":
      return {
        ...base,
        invocationPath: "Google Gemini API generateContent",
        config: {
          thinkingLevel: request.googleThinkingLevel ?? "provider default",
          maxOutputTokens: request.maxOutputTokens
        }
      };
  }
}

interface OpenAIResponseBody {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
    }>;
  }>;
  error?: unknown;
}

interface AnthropicResponseBody {
  content?: Array<{
    type?: string;
    text?: string;
  }>;
  error?: unknown;
}

interface GoogleResponseBody {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: unknown;
}
