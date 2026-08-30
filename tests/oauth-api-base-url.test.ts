import { describe, expect, it } from "vitest";

import { NATIVE_API_BASE_URL, resolveApiBaseUrl } from "../lib/api-base-url";

describe("API base URL routing", () => {
  it("uses an explicitly configured API URL and trims its trailing slash", () => {
    expect(resolveApiBaseUrl({ apiBaseUrl: "https://api.example.test/", platform: "android" })).toBe("https://api.example.test");
  });

  it("uses the published OMNI LIFE API for native builds with no public build variable", () => {
    expect(resolveApiBaseUrl({ platform: "android" })).toBe(NATIVE_API_BASE_URL);
    expect(resolveApiBaseUrl({ platform: "ios" })).toBe(NATIVE_API_BASE_URL);
  });

  it("continues deriving the development API host for web previews", () => {
    expect(resolveApiBaseUrl({
      platform: "web",
      browserOrigin: { protocol: "https:", hostname: "8081-sandbox.sg1.manus.computer" },
    })).toBe("https://3000-sandbox.sg1.manus.computer");
  });
});
