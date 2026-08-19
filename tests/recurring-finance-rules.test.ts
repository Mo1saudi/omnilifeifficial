import { describe, expect, it } from "vitest";

import { canAddRecurringFinanceEntry, FREE_RECURRING_FINANCE_LIMIT, RECURRING_FINANCE_REMINDER_FREQUENCIES, type RecurringFinanceReminderFrequency } from "../lib/recurring-finance-rules";

describe("recurring finance limits", () => {
  it("limits Free accounts to five recurring financial entries", () => {
    expect(FREE_RECURRING_FINANCE_LIMIT).toBe(5);
    expect(canAddRecurringFinanceEntry(4, false)).toBe(true);
    expect(canAddRecurringFinanceEntry(5, false)).toBe(false);
  });

  it("allows paid accounts to add recurring financial entries without the Free limit", () => {
    expect(canAddRecurringFinanceEntry(500, true)).toBe(true);
  });

  it("limits financial reminder cadence to daily, monthly, and yearly schedules", () => {
    const choices: RecurringFinanceReminderFrequency[] = ["daily", "monthly", "yearly"];
    expect(RECURRING_FINANCE_REMINDER_FREQUENCIES).toEqual(choices);
  });
});
