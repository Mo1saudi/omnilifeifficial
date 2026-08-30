import { describe, expect, it } from "vitest";
import { buildTaskWidgetSnapshot } from "../lib/task-widget-snapshot";

describe("buildTaskWidgetSnapshot", () => {
  it("keeps only the first three open task titles and never task details", () => {
    expect(buildTaskWidgetSnapshot([
      { id: "done", title: "منجزة", done: true },
      { id: "blank", title: "   ", done: false },
      { id: "one", title: "  تحضير العرض  ", done: false },
      { id: "two", title: "متابعة البريد", done: false },
      { id: "three", title: "شراء الاحتياجات", done: false },
      { id: "four", title: "لا تظهر", done: false },
    ])).toEqual([
      { id: "one", title: "تحضير العرض" },
      { id: "two", title: "متابعة البريد" },
      { id: "three", title: "شراء الاحتياجات" },
    ]);
  });
});
