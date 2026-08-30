import { describe, expect, it } from "vitest";

import { financeWarningCopy, financialCycleBounds, isInsideFinancialCycle, normalizeFinancialCycle } from "../lib/finance-cycle";

describe("financial cycle", () => {
  it("uses the previous month when today occurs before the configured start day", () => {
    const cycle = normalizeFinancialCycle({ startDay: 20 });
    const now = new Date("2026-08-12T12:00:00.000Z");
    const bounds = financialCycleBounds(now, cycle);
    expect(bounds.start.toISOString().slice(0, 10)).toBe("2026-07-20");
    expect(isInsideFinancialCycle("2026-08-01T09:00:00.000Z", now, cycle)).toBe(true);
    expect(isInsideFinancialCycle("2026-07-19T23:59:00.000Z", now, cycle)).toBe(false);
  });

  it("clamps invalid cycle start days and preserves the selected warning tone across rotating copy", () => {
    expect(normalizeFinancialCycle({ startDay: 31 }).startDay).toBe(1);
    const balanced = financeWarningCopy({ isArabic: true, reason: "daily_limit", amount: 1200, limit: 1000, variationKey: "balanced" });
    const gentle = financeWarningCopy({ isArabic: true, reason: "daily_limit", amount: 1200, limit: 1000, tone: "gentle", variationKey: "gentle" });
    const direct = financeWarningCopy({ isArabic: true, reason: "daily_limit", amount: 1200, limit: 1000, tone: "direct", variationKey: "direct" });
    const playful = financeWarningCopy({ isArabic: true, reason: "daily_limit", amount: 1200, limit: 1000, tone: "playful", variationKey: "playful" });
    expect(balanced).toMatch(/جرس|متوازن|الميزانية/);
    expect(gentle).toMatch(/بلطف|هادئ|نفس/);
    expect(direct).toMatch(/وقف|واضح|الحد/);
    expect(playful).toMatch(/المحفظة|الميزانية|الكارت/);
    expect(financeWarningCopy({ isArabic: false, reason: "large_transaction", amount: 800, variationKey: "english" })).toContain("800");
  });

});
