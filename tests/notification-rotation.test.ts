import { describe, expect, it } from "vitest";

import { financeWarningCopy } from "../lib/finance-cycle";
import { notificationRotationIndex, pickNotificationVariation } from "../lib/notification-rotation";

describe("notification rotation", () => {
  it("is deterministic for the same event key while distributing different event keys", () => {
    expect(notificationRotationIndex("task:alpha", 3)).toBe(notificationRotationIndex("task:alpha", 3));
    const indices = new Set(Array.from({ length: 24 }, (_, index) => notificationRotationIndex(`task:${index}`, 3)));
    expect(indices.size).toBeGreaterThan(1);
    expect(pickNotificationVariation(["first", "second", "third"], "task:alpha")).toBe(pickNotificationVariation(["first", "second", "third"], "task:alpha"));
  });

  it("varies finance copy across events without changing the selected tone", () => {
    const copies = new Set(Array.from({ length: 30 }, (_, index) => financeWarningCopy({ isArabic: true, reason: "daily_limit", amount: 1200, limit: 1000, tone: "playful", variationKey: `event:${index}` })));
    expect(copies.size).toBeGreaterThan(1);
    for (const copy of copies) {
      expect(copy).toMatch(/المحفظة|الميزانية|الكارت/);
      expect(copy).toContain("١٬٢٠٠");
    }
  });
});
