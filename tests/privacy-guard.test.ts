import { describe, expect, it } from "vitest";

import { DEFAULT_PRIVACY_PREFERENCES, normalizePrivacyPreferences, shouldLockAfterBackground } from "../lib/privacy-guard";
import { parseOmniLifeDataSnapshot } from "../lib/life-data-storage";

describe("privacy guard", () => {
  it("uses a safe delay range and locks only when the setting is enabled", () => {
    const enabled = normalizePrivacyPreferences({ appLockEnabled: true, lockAfterBackgroundMs: 1 });
    expect(enabled.lockAfterBackgroundMs).toBe(5_000);
    expect(shouldLockAfterBackground(enabled, 4_999)).toBe(false);
    expect(shouldLockAfterBackground(enabled, 5_000)).toBe(true);
    expect(shouldLockAfterBackground(DEFAULT_PRIVACY_PREFERENCES, 60_000)).toBe(false);
  });
});

describe("portable life-data snapshots", () => {
  it("accepts only complete snapshots and applies safe defaults", () => {
    expect(parseOmniLifeDataSnapshot(JSON.stringify({ tasks: [], habits: [], ideas: [], subscriptions: [] }))).toMatchObject({ habitCompletionCounts: {}, dailyEnergy: "high", dailyMood: "good" });
    expect(parseOmniLifeDataSnapshot(JSON.stringify({ tasks: {}, habits: [], ideas: [], subscriptions: [] }))).toBeNull();
  });
});
