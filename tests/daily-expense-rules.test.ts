import { describe, expect, it } from "vitest";

import { isRecordedOnDate, parsePositiveEgpAmount } from "../lib/daily-expense-rules";

describe("daily expense rules", () => {
  it("accepts valid EGP amounts written with Arabic or Latin digits", () => {
    expect(parsePositiveEgpAmount("١٬٢٣٤٫٥٠")).toBe(1234.5);
    expect(parsePositiveEgpAmount("125.75")).toBe(125.75);
  });

  it("rejects non-positive and invalid expense amounts", () => {
    expect(parsePositiveEgpAmount("0")).toBeNull();
    expect(parsePositiveEgpAmount("غير صحيح")).toBeNull();
  });

  it("keeps daily totals limited to entries recorded on the selected day", () => {
    const day = new Date("2026-08-19T12:00:00.000Z");
    expect(isRecordedOnDate("2026-08-19T08:00:00.000Z", day)).toBe(true);
    expect(isRecordedOnDate("2026-08-18T23:59:00.000Z", day)).toBe(false);
  });
});
