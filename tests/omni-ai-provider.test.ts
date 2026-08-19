import { describe, expect, it } from "vitest";

import { OMNI_AI_MODEL, OMNI_AI_PROVIDER_NAME } from "../lib/omni-ai-provider";

describe("OMNI LIFE Gemini provider configuration", () => {
  it("uses the validated Google Gemini Flash model through the server-side provider contract", () => {
    expect(OMNI_AI_MODEL).toBe("gemini-2.5-flash");
    expect(OMNI_AI_PROVIDER_NAME).toBe("Google Gemini");
  });
});
