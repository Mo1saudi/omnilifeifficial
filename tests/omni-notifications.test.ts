import { describe, expect, it } from "vitest";

import { buildOmniNotificationRoute, parseOmniNotificationTarget } from "../lib/notification-routing";

describe("OMNI LIFE notification routing", () => {
  it("creates a target route for a task reminder", () => {
    expect(buildOmniNotificationRoute({ kind: "task", id: "task 7" })).toBe("/?screen=tasks&targetId=task+7");
  });

  it("accepts only supported task and habit notification payloads", () => {
    expect(parseOmniNotificationTarget({ target: { kind: "habit", id: "habit-2" } })).toEqual({ kind: "habit", id: "habit-2" });
    expect(parseOmniNotificationTarget({ target: { kind: "finance", id: "item-1" } })).toBeNull();
    expect(parseOmniNotificationTarget({ target: { kind: "task", id: "" } })).toBeNull();
  });
});
