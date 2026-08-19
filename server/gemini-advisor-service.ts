import { OMNI_AI_MODEL } from "../lib/omni-ai-provider";

type GeminiInteractionPayload = {
  output_text?: unknown;
  steps?: Array<{
    content?: Array<{ type?: string; text?: unknown }>;
  }>;
};

export type GeminiAdvisorRequest = {
  systemInstruction: string;
  userContext: Record<string, unknown>;
};

/** Extracts visible text while tolerating both direct and step-based Gemini responses. */
export function extractGeminiAdvisorText(payload: GeminiInteractionPayload): string {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  const text = (payload.steps ?? [])
    .flatMap((step) => step.content ?? [])
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => String(part.text).trim())
    .filter(Boolean)
    .join("\n")
    .trim();

  return text;
}

/**
 * Calls Google Gemini from the server only. The API key is read at request time
 * from the environment and is never sent to the mobile client or returned in a response.
 */
export async function requestGeminiAdvisorGuidance({ systemInstruction, userContext }: GeminiAdvisorRequest): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Google Gemini is not configured on the server.");

  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      model: OMNI_AI_MODEL,
      input: JSON.stringify(userContext),
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: "low",
        temperature: 0.35,
        max_output_tokens: 700,
      },
    }),
  });

  if (!response.ok) {
    console.error("[GeminiAdvisor] Request failed", { status: response.status });
    throw new Error("Google Gemini could not generate advisor guidance.");
  }

  const payload = await response.json() as GeminiInteractionPayload;
  const text = extractGeminiAdvisorText(payload);
  if (!text) throw new Error("Google Gemini returned no advisor guidance.");
  return text;
}
