import { scheduleHabitReminderNotification } from "./omni-notifications";
import type { RecurringFinanceReminderFrequency } from "./recurring-finance-rules";

export type { RecurringFinanceReminderFrequency } from "./recurring-finance-rules";

export async function scheduleRecurringFinanceReminder(input: {
  entryId: string;
  title: string;
  amount: number;
  reminderAt: Date;
  frequency: RecurringFinanceReminderFrequency;
  isArabic: boolean;
}) {
  return scheduleHabitReminderNotification(
    {
      title: input.isArabic ? `تذكير التزام: ${input.title}` : `Commitment reminder: ${input.title}`,
      body: input.isArabic ? `استحقاق بقيمة ${input.amount.toLocaleString("ar-EG")} ج.م.` : `An amount of ${input.amount.toLocaleString("en-US")} EGP is due.`,
      target: { kind: "finance", id: input.entryId },
    },
    input.reminderAt,
    input.frequency,
  );
}
