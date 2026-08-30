import { describe, expect, it } from "vitest";

import { buildEveningSummaryCopy, buildMorningSummaryCopy, buildWelcomeNotificationCopy, notificationDisplayName, personalizeReminderBody } from "../lib/personalized-notification-copy";

describe("personalized notification copy", () => {
  it("uses a compact display name in the first-registration welcome", () => {
    expect(notificationDisplayName("محمد أحمد علي محمود")).toBe("محمد أحمد");
    expect(buildWelcomeNotificationCopy(true, "محمد أحمد علي").title).toBe("نورتنا يا محمد أحمد");
  });

  it("creates named morning and evening summaries with task and habit progress", () => {
    const morning = buildMorningSummaryCopy(true, "سارة خالد", { taskTitles: ["مراجعة العرض"], habitTitles: ["المشي"], tasksPlanned: 2, habitsPlanned: 1 }, "morning-test");
    const evening = buildEveningSummaryCopy(true, "سارة خالد", { completedTasks: 2, tasksPlanned: 3, completedHabits: 1, habitsPlanned: 2 }, "evening-test");
    expect(morning.title).toBe("صباح الخير يا سارة خالد");
    expect(morning.body).toContain("مراجعة العرض");
    expect(evening.title).toBe("مساء الخير يا سارة خالد");
    expect(evening.body).toContain("2");
  });

  it("does not add a leading comma or Arabic address when a name is unavailable", () => {
    expect(personalizeReminderBody(true, "", "ابدأ الآن.")).toBe("ابدأ الآن.");
    expect(personalizeReminderBody(true, "ليلى", "ابدأ الآن.")).toBe("ليلى، ابدأ الآن.");
  });
});
