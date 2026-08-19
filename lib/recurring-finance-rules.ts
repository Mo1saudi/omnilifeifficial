export const FREE_RECURRING_FINANCE_LIMIT = 5;
export const RECURRING_FINANCE_REMINDER_FREQUENCIES = ["daily", "monthly", "yearly"] as const;
export type RecurringFinanceReminderFrequency = (typeof RECURRING_FINANCE_REMINDER_FREQUENCIES)[number];

export function canAddRecurringFinanceEntry(currentCount: number, hasPremiumAccess: boolean) {
  return hasPremiumAccess || currentCount < FREE_RECURRING_FINANCE_LIMIT;
}
