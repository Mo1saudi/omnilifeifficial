import { describe, expect, it } from "vitest";

import { buildAutomaticRoutineDigest, buildAutomaticRoutineSlots, buildRecurringRoutineReminders } from "../lib/automatic-routine-plan";
import { DEFAULT_NOTIFICATION_DENSITY_PREFERENCES } from "../lib/notification-density";

describe("automatic routine digest", () => {
  it("creates one future routine slot per day rather than separate category pulses", () => {
    const slots = buildAutomaticRoutineSlots(new Date("2026-08-24T08:00:00.000Z"), 3);
    expect(slots).toHaveLength(3);
    expect(slots.map((slot) => slot.at.getUTCHours())).toEqual([9, 9, 9]);
  });

  it("summarizes the main app areas in one Arabic notification", () => {
    const digest = buildAutomaticRoutineDigest(true, "محمد", { taskTitles: ["مراجعة الخطة"], habitTitles: ["المشي"] }, "digest-test");
    expect(digest.title).toBe("صباح الخير يا محمد");
    expect(digest.body).toMatch(/مراجعة الخطة|مهام/);
    expect(digest.body).toMatch(/المشي|عادات/);
  });

  it("creates durable daily and weekly section reminders instead of stopping after a short window", () => {
    const reminders = buildRecurringRoutineReminders(new Date("2026-08-24T08:00:00.000Z"), true, "محمد");

    expect(reminders).toHaveLength(5);
    expect(reminders.find((reminder) => reminder.id === "daily-omni-digest")).toMatchObject({ repeat: "daily", section: "persona" });
    expect(reminders.filter((reminder) => reminder.repeat === "weekly").map((reminder) => reminder.section)).toEqual(["tasks", "habits", "finance", "persona"]);
    expect(reminders.every((reminder) => reminder.at.getTime() > new Date("2026-08-24T08:00:00.000Z").getTime())).toBe(true);
  });

  it("honors the administrator-selected global and per-section density without duplicating reminders", () => {
    const now = new Date("2026-08-24T08:00:00.000Z");
    const calm = buildRecurringRoutineReminders(now, true, "", { ...DEFAULT_NOTIFICATION_DENSITY_PREFERENCES, global: "calm" });
    expect(calm).toHaveLength(1);
    expect(calm[0]).toMatchObject({ id: "daily-omni-digest", section: "persona" });

    const focusedWithoutFinance = buildRecurringRoutineReminders(now, true, "", { global: "focused", sections: { tasks: "inherit", habits: "inherit", finance: "off", persona: "inherit" } });
    expect(focusedWithoutFinance).toHaveLength(7);
    expect(focusedWithoutFinance.some((reminder) => reminder.section === "finance")).toBe(false);
    expect(new Set(focusedWithoutFinance.map((reminder) => reminder.id)).size).toBe(focusedWithoutFinance.length);

    const disabledGlobally = buildRecurringRoutineReminders(now, true, "", { global: "off", sections: { tasks: "focused", habits: "focused", finance: "focused", persona: "focused" } });
    expect(disabledGlobally).toEqual([]);
  });
});
