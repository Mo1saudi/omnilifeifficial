export const FREE_RECURRING_FINANCE_LIMIT = 5;

export function canAddRecurringFinanceEntry(currentCount: number, hasPremiumAccess: boolean) {
  return hasPremiumAccess || currentCount < FREE_RECURRING_FINANCE_LIMIT;
}
