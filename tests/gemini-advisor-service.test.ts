import { describe, expect, it } from "vitest";

import { extractGeminiAdvisorText } from "../server/gemini-advisor-service";

describe("Gemini advisor response extraction", () => {
  it("prefers the direct output text returned by the interactions API", () => {
    expect(extractGeminiAdvisorText({ output_text: "ابدأ بمهمة صغيرة الآن." })).toBe("ابدأ بمهمة صغيرة الآن.");
  });

  it("falls back to visible text blocks when output_text is absent", () => {
    expect(extractGeminiAdvisorText({ steps: [{ content: [{ type: "thought", text: "hidden" }, { type: "text", text: "اكتب عنوان المهمة." }] }] })).toBe("اكتب عنوان المهمة.");
  });
});
