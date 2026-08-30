import { describe, expect, it } from "vitest";
import { buildWeeklySpendingReport } from "../lib/finance-weekly-report";

describe("weekly spending report", () => {
  it("groups expense entries by day, excludes income, and flags days over the limit", () => {
    const report = buildWeeklySpendingReport([
      { amount: 120, recordedAt: "2026-08-20T10:00:00", transactionDirection: "expense" },
      { amount: 40, recordedAt: "2026-08-20T17:00:00", transactionDirection: "expense" },
      { amount: 900, recordedAt: "2026-08-21T11:00:00", transactionDirection: "income" },
      { amount: 250, recordedAt: "2026-08-25T10:00:00", transactionDirection: "expense" },
    ], 200, new Date("2026-08-25T12:00:00"));

    expect(report).toHaveLength(7);
    expect(report.find((point) => point.dateKey === "2026-08-20")).toMatchObject({ spent: 160, exceeded: false });
    expect(report.find((point) => point.dateKey === "2026-08-25")).toMatchObject({ spent: 250, exceeded: true });
    expect(report.find((point) => point.dateKey === "2026-08-21")?.spent).toBe(0);
  });
});
