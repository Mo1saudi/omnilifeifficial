import { describe, expect, it } from "vitest";

import { planNotificationDeviceCleanup } from "../server/notification-device-cleanup";

describe("notification device cleanup", () => {
  it("keeps the newest manual-account device and disables only its older devices", () => {
    const result = planNotificationDeviceCleanup([
      { id: 1, manualEmail: "admin@example.com", lastSeenAt: new Date("2026-08-20T08:00:00.000Z") },
      { id: 2, manualEmail: "ADMIN@example.com", lastSeenAt: new Date("2026-08-22T08:00:00.000Z") },
      { id: 3, manualEmail: "admin@example.com", lastSeenAt: new Date("2026-08-25T08:00:00.000Z") },
    ]);

    expect(result).toMatchObject({ activeDeviceCount: 3, accountCount: 1, preservedDeviceIds: [3], disableDeviceIds: [2, 1] });
  });

  it("keeps one latest device for each separate account and does not remove unassigned records", () => {
    const result = planNotificationDeviceCleanup([
      { id: 1, manualEmail: "first@example.com", lastSeenAt: new Date("2026-08-22T08:00:00.000Z") },
      { id: 2, manualEmail: "first@example.com", lastSeenAt: new Date("2026-08-23T08:00:00.000Z") },
      { id: 3, userId: 10, lastSeenAt: new Date("2026-08-21T08:00:00.000Z") },
      { id: 4, userId: 10, lastSeenAt: new Date("2026-08-24T08:00:00.000Z") },
      { id: 5, lastSeenAt: new Date("2026-08-20T08:00:00.000Z") },
    ]);

    expect(result).toMatchObject({ accountCount: 3, preservedDeviceIds: [2, 4, 5], disableDeviceIds: [1, 3] });
  });
});
