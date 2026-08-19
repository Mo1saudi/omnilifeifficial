import { describe, expect, it } from "vitest";
import { parseBankSms } from "../lib/bank-sms-parser";
import { assessOverspending } from "../lib/overspending-rules";

describe("bank SMS parser", () => {
  it("extracts an Arabic card purchase without retaining the message body", () => {
    const parsed = parseBankSms({ _id: 7, date: Date.parse("2026-08-19T10:00:00Z"), body: "تم خصم مبلغ ١٢٥٫٥٠ ج.م من بطاقتك لدى Market One" });
    expect(parsed).toMatchObject({ amount: 125.5, direction: "expense", merchant: "Market One", source: "sms" });
    expect(parsed).not.toHaveProperty("body");
  });

  it("extracts an English deposit and ignores unrelated messages", () => {
    expect(parseBankSms({ _id: 8, date: Date.now(), body: "EGP 2,000.00 credited to your account from salary" })?.direction).toBe("income");
    expect(parseBankSms({ _id: 9, date: Date.now(), body: "Your package arrives tomorrow" })).toBeNull();
  });
});

describe("overspending assessment", () => {
  it("flags a daily limit breach and rapid same-day transactions", () => {
    const now = new Date("2026-08-19T12:00:00Z");
    expect(assessOverspending([{ amount: 600, occurredAt: now.toISOString() }, { amount: 500, occurredAt: now.toISOString() }], 1000, now).reason).toBe("daily_limit");
    expect(assessOverspending([1, 2, 3].map((offset) => ({ amount: 10, occurredAt: new Date(now.getTime() - offset * 60_000).toISOString() })), 1000, now).reason).toBe("rapid_withdrawals");
  });
});
