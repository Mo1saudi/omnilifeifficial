import { describe, expect, it } from "vitest";

const geminiApiKey = process.env.GEMINI_API_KEY;

describe("Gemini API credential", () => {
  it.skipIf(!geminiApiKey)("lists available Gemini models with the configured server-side key", async () => {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
      headers: { "x-goog-api-key": geminiApiKey! },
    });

    expect(response.ok).toBe(true);
    const payload = await response.json() as { models?: Array<{ name?: string }> };
    expect(payload.models?.length).toBeGreaterThan(0);
  });
});
