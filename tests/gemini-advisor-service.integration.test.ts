import { describe, expect, it } from "vitest";

import { requestGeminiAdvisorGuidance } from "../server/gemini-advisor-service";

describe("Google Gemini advisor adapter", () => {
  it.skipIf(!process.env.GEMINI_API_KEY)("returns short Arabic guidance through the server-side adapter", async () => {
    const message = await requestGeminiAdvisorGuidance({
      systemInstruction: "Reply only in Arabic. Give a single practical step in no more than 12 words.",
      userContext: { userMessage: "أشعر بالتسويف", energy: "low", mood: "low", openTasks: [{ title: "ترتيب المكتب" }] },
    });

    expect(message.length).toBeGreaterThan(2);
    expect(message.length).toBeLessThan(800);
  }, 20_000);
});
