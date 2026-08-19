import { describe, expect, it } from "vitest";

import { shouldCheckForInAppUpdate } from "../lib/app-update-policy";

describe("in-app update policy", () => {
  it("checks only when a compatible native update runtime is enabled", () => {
    expect(shouldCheckForInAppUpdate("android", true)).toBe(true);
    expect(shouldCheckForInAppUpdate("ios", true)).toBe(true);
  });

  it("never checks from web or a disabled development update runtime", () => {
    expect(shouldCheckForInAppUpdate("web", true)).toBe(false);
    expect(shouldCheckForInAppUpdate("android", false)).toBe(false);
  });
});
