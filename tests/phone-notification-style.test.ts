import { describe, expect, it } from "vitest";

import { formatPhoneNotification } from "../lib/phone-notification-style";

describe("phone notification presentation", () => {
  it("uses a consistent OMNI LIFE heading with a finance-specific color", () => {
    expect(formatPhoneNotification("finance", { title: "تنبيه حد الإنفاق", body: "اقتربت من حدك اليومي." })).toEqual({
      title: "OMNI LIFE · الماليات",
      body: "تنبيه حد الإنفاق\nاقتربت من حدك اليومي.",
      color: "#FFC36B",
    });
  });

  it("keeps administrator campaigns concise and identifiable in the phone tray", () => {
    expect(formatPhoneNotification("admin", { title: "تحديث مهم", body: "افتح التطبيق للاطلاع على التفاصيل." })).toEqual({
      title: "OMNI LIFE · تحديث من OMNI LIFE",
      body: "تحديث مهم\nافتح التطبيق للاطلاع على التفاصيل.",
      color: "#FF8DC7",
    });
  });
});
