import { describe, expect, it } from "vitest";

import { createCampaignLinkToken } from "../server/campaign-link-token";

describe("campaign link tokens", () => {
  it("creates an opaque token for linked campaigns without blocking campaigns without links", () => {
    expect(createCampaignLinkToken(false)).toBeNull();
    expect(createCampaignLinkToken(true)).toMatch(/^[0-9a-f-]{36}$/i);
  });
});
