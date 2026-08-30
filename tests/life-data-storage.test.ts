import { describe, expect, it } from "vitest";

import { omniLifeDataStorageKey, parseOmniLifeDataSnapshot } from "../lib/life-data-storage";

describe("OMNI LIFE local data persistence", () => {
  it("uses a resettable per-user key", () => {
    expect(omniLifeDataStorageKey(" USER@EXAMPLE.COM ")).toContain("omni-life:user-data:user%40example.com");
  });

  it("restores a complete saved snapshot and rejects malformed data", () => {
    const snapshot = parseOmniLifeDataSnapshot(JSON.stringify({ tasks: [{ id: "t1" }], habits: [{ id: "h1" }], ideas: [], subscriptions: [], habitCompletionCounts: { h1: 1 }, dailyEnergy: "low", dailyMood: "calm" }));
    expect(snapshot?.tasks).toHaveLength(1);
    expect(snapshot?.habitCompletionCounts).toEqual({ h1: 1 });
    expect(parseOmniLifeDataSnapshot('{"tasks":[]}')).toBeNull();
  });
});
