import { describe, expect, it } from "vitest";

import { parseVoiceQuickIntent } from "../lib/voice-intent";

describe("voice review confirmation", () => {
  it("uses the user-edited final text when deciding what to save", () => {
    const confirmedText = "صرفت ١٢٥ جنيه على قهوة";

    expect(parseVoiceQuickIntent(confirmedText)).toMatchObject({
      kind: "expense",
      amount: 125,
      category: "طعام ومشروبات",
    });
  });

  it("keeps an edited reminder as a task instead of the earlier transcription", () => {
    const confirmedText = "لازم أراجع التقرير غدًا";

    expect(parseVoiceQuickIntent(confirmedText, new Date("2026-08-25T12:00:00.000Z"))).toMatchObject({
      kind: "task",
      title: "أراجع التقرير غدًا",
    });
  });
});
