import { describe, expect, it } from "vitest";

import { OMNI_AI_MODEL, OMNI_AI_PROVIDER_NAME } from "../lib/omni-ai-provider";

describe("OMNI LIFE Gemini provider configuration", () => {
  it("uses the lightweight Gemini model through the server-side provider contract", () => {
    expect(OMNI_AI_MODEL).toBe("gemini-3-flash-preview");
    expect(OMNI_AI_PROVIDER_NAME).toBe("Gemini");
  });
});
