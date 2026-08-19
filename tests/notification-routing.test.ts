import { describe, expect, it } from "vitest";

import { buildOmniNotificationRoute, parseOmniNotificationTarget } from "../lib/notification-routing";

describe("automatic notification routing", () => {
  it("routes Finance, Ideas, and daily review reminders to their matching screens", () => {
    expect(buildOmniNotificationRoute({ kind: "finance", id: "daily-finance" })).toContain("screen=finance");
    expect(buildOmniNotificationRoute({ kind: "ideas", id: "daily-ideas" })).toContain("screen=ideas");
    expect(buildOmniNotificationRoute({ kind: "dashboard", id: "daily-review" })).toContain("screen=dashboard");
  });

  it("recognizes the extended automatic-routine target kinds", () => {
    expect(parseOmniNotificationTarget({ target: { kind: "finance", id: "daily-finance" } })).toEqual({ kind: "finance", id: "daily-finance" });
    expect(parseOmniNotificationTarget({ target: { kind: "dashboard", id: "daily-review" } })).toEqual({ kind: "dashboard", id: "daily-review" });
  });
});
