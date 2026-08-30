import { afterEach, describe, expect, it, vi } from "vitest";

const dbMock = vi.hoisted(() => ({
  getNotificationCampaign: vi.fn(),
  updateNotificationCampaign: vi.fn(),
  listActiveNotificationDevices: vi.fn(),
  listActiveNotificationDevicesForManualEmail: vi.fn(),
  createNotificationCampaignDelivery: vi.fn(),
  deactivateNotificationDevice: vi.fn(),
}));

vi.mock("../server/db", () => dbMock);

import { dispatchNotificationCampaign, sendAdministratorPushTest } from "../server/notification-campaign-service";

const campaign = {
  id: 14,
  title: "تذكير OMNI LIFE",
  body: "أكمل عادتك اليوم.",
  destinationUrl: "https://omnilife.example.com/learn-more",
  category: "habit_tip" as const,
  audience: "all_opted_in" as const,
  status: "draft" as const,
};

describe("remote notification campaign delivery", () => {
  afterEach(() => vi.restoreAllMocks());

  it("sends only opted-in device records supplied by the database and records Expo acceptance", async () => {
    dbMock.getNotificationCampaign.mockResolvedValue(campaign);
    dbMock.listActiveNotificationDevices.mockResolvedValue([{ id: 7, expoPushToken: "ExponentPushToken[accepted-device]" }]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [{ status: "ok", id: "ticket-1" }] }) }));

    await expect(dispatchNotificationCampaign(14)).resolves.toEqual({ accepted: 1, failed: 0, recipients: 1 });
    expect(dbMock.listActiveNotificationDevices).toHaveBeenCalledWith("all_opted_in", undefined);
    expect(dbMock.createNotificationCampaignDelivery).toHaveBeenCalledWith(expect.objectContaining({ campaignId: 14, deviceId: 7, expoTicketId: "ticket-1", status: "accepted" }));
    expect(dbMock.updateNotificationCampaign).toHaveBeenLastCalledWith(14, expect.objectContaining({ status: "sent" }));
    const request = vi.mocked(fetch).mock.calls[0]?.[1];
    const payload = JSON.parse(String(request?.body));
    expect(payload).toEqual([expect.objectContaining({ title: "OMNI LIFE · تحديث من OMNI LIFE", body: "تذكير OMNI LIFE\nأكمل عادتك اليوم.", color: "#FF8DC7", priority: "high", channelId: "omni-life-high-priority", badge: 1, data: expect.objectContaining({ campaignId: 14, externalUrl: "https://omnilife.example.com/learn-more", linkClickToken: expect.any(String) }) })]);
    expect(payload[0].data.target).toBeUndefined();
    expect(payload[0].data.url).toBeUndefined();
    expect(dbMock.createNotificationCampaignDelivery).toHaveBeenCalledWith(expect.objectContaining({ linkClickToken: payload[0].data.linkClickToken }));
  });

  it("deactivates an unregistered Expo device instead of continuing to target it", async () => {
    dbMock.getNotificationCampaign.mockResolvedValue({ ...campaign, id: 15 });
    dbMock.listActiveNotificationDevices.mockResolvedValue([{ id: 8, expoPushToken: "ExponentPushToken[removed-device]" }]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [{ status: "error", details: { error: "DeviceNotRegistered" } }] }) }));

    await expect(dispatchNotificationCampaign(15)).resolves.toEqual({ accepted: 0, failed: 1, recipients: 1 });
    expect(dbMock.deactivateNotificationDevice).toHaveBeenCalledWith(8);
    expect(dbMock.createNotificationCampaignDelivery).toHaveBeenCalledWith(expect.objectContaining({ status: "invalid_token" }));
  });

  it("sends promotions as phone notifications without adding inbox payload data", async () => {
    dbMock.getNotificationCampaign.mockResolvedValue({ ...campaign, id: 16, category: "promotion" });
    dbMock.listActiveNotificationDevices.mockResolvedValue([{ id: 9, expoPushToken: "ExponentPushToken[promotion-device]" }]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [{ status: "ok", id: "ticket-promotion" }] }) }));

    await dispatchNotificationCampaign(16);
    const request = vi.mocked(fetch).mock.calls[0]?.[1];
    const payload = JSON.parse(String(request?.body));
    expect(payload[0]).toEqual(expect.objectContaining({ priority: "high", channelId: "omni-life-high-priority", data: expect.objectContaining({ category: "promotion" }) }));
    expect(payload[0].data.target).toBeUndefined();
    expect(payload[0].data.promotionBadgeOnly).toBeUndefined();
  });

  it("saves a completed campaign with a clear warning when no opted-in device matches the audience", async () => {
    dbMock.getNotificationCampaign.mockResolvedValue({ ...campaign, id: 17 });
    dbMock.listActiveNotificationDevices.mockResolvedValue([]);

    await expect(dispatchNotificationCampaign(17)).resolves.toEqual({
      accepted: 0,
      failed: 0,
      recipients: 0,
      warning: "No active opted-in devices match the selected audience.",
    });
    expect(dbMock.updateNotificationCampaign).toHaveBeenLastCalledWith(17, expect.objectContaining({ status: "sent" }));
  });

  it("records a failed campaign result instead of throwing a generic publishing error when Expo is unavailable", async () => {
    dbMock.getNotificationCampaign.mockResolvedValue({ ...campaign, id: 18 });
    dbMock.listActiveNotificationDevices.mockResolvedValue([{ id: 10, expoPushToken: "ExponentPushToken[offline-device]" }]);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));

    await expect(dispatchNotificationCampaign(18)).resolves.toEqual(expect.objectContaining({
      accepted: 0,
      failed: 0,
      recipients: 1,
      error: "network unavailable",
    }));
    expect(dbMock.updateNotificationCampaign).toHaveBeenLastCalledWith(18, { status: "failed" });
  });

  it("sends a test notification only to the authenticated administrator's opted-in device", async () => {
    dbMock.listActiveNotificationDevicesForManualEmail.mockResolvedValue([{ id: 21, expoPushToken: "ExponentPushToken[administrator-device]" }]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [{ status: "ok", id: "administrator-test-ticket" }] }) }));

    await expect(sendAdministratorPushTest({ adminEmail: "mohamedseo2002@gmail.com", title: "اختبار", body: "اختبار الهاتف" })).resolves.toEqual({ accepted: 1, failed: 0, recipients: 1 });
    expect(dbMock.listActiveNotificationDevicesForManualEmail).toHaveBeenCalledWith("mohamedseo2002@gmail.com");
    const request = vi.mocked(fetch).mock.calls[0]?.[1];
    const payload = JSON.parse(String(request?.body));
    expect(payload).toEqual([expect.objectContaining({
      to: "ExponentPushToken[administrator-device]",
      title: "OMNI LIFE · تحديث من OMNI LIFE",
      body: "اختبار\nاختبار الهاتف",
      color: "#FF8DC7",
      data: { type: "administrator_push_test", isTest: true },
    })]);
  });

  it("targets only the newest administrator device so stale installs cannot break a test", async () => {
    dbMock.listActiveNotificationDevicesForManualEmail.mockResolvedValue([
      { id: 31, expoPushToken: "ExponentPushToken[legacy-project-device]", lastSeenAt: new Date("2026-08-22T10:00:00.000Z") },
      { id: 32, expoPushToken: "ExponentPushToken[current-project-device]", lastSeenAt: new Date("2026-08-25T06:35:31.000Z") },
    ]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [{ status: "ok" }] }) }));

    await expect(sendAdministratorPushTest({ adminEmail: "mohamedseo2002@gmail.com", title: "اختبار", body: "رسالة" })).resolves.toEqual({ accepted: 1, failed: 0, recipients: 1 });
    expect(fetch).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
    expect(payload).toEqual([expect.objectContaining({ to: "ExponentPushToken[current-project-device]" })]);
  });

  it("returns Expo's safe ticket rejection reason for the current administrator device", async () => {
    dbMock.listActiveNotificationDevicesForManualEmail.mockResolvedValue([{ id: 42, expoPushToken: "ExponentPushToken[current-device]" }]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [{ status: "error", details: { error: "InvalidCredentials" } }] }) }));

    await expect(sendAdministratorPushTest({ adminEmail: "mohamedseo2002@gmail.com", title: "اختبار", body: "رسالة" })).resolves.toEqual({ accepted: 0, failed: 1, recipients: 1, error: "InvalidCredentials" });
  });
});
