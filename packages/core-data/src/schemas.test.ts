import { describe, expect, it } from "vitest";
import { PLATFORMS } from "./platforms.js";
import { EstimateInputSchema, PlatformSchema } from "./schemas.js";

const platform = PLATFORMS[0];
const estimate = { tier: "hobby", projects: 2, environments: 2 };

describe("PlatformSchema", () => {
  it("accepts a valid platform", () => {
    expect(PlatformSchema.safeParse(platform).success).toBe(true);
  });

  it.each(["slug", "category"])("rejects a platform without %s", (field) => {
    const result = PlatformSchema.safeParse({ ...platform, [field]: undefined });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual([field]);
  });

  it("rejects an unknown category", () => {
    expect(PlatformSchema.safeParse({ ...platform, category: "FOO" }).success).toBe(false);
  });

  it("rejects a negative price", () => {
    const pricing = { ...platform.pricing, hobbyMonthlyUsd: -1 };

    expect(PlatformSchema.safeParse({ ...platform, pricing }).success).toBe(false);
  });
});

describe("EstimateInputSchema", () => {
  it("accepts a valid input", () => {
    expect(EstimateInputSchema.safeParse(estimate).success).toBe(true);
  });

  it.each([
    { tier: "free" },
    { projects: 0 },
    { projects: 1.5 },
    { projects: 21 },
    { environments: 4 },
    { extra: true }
  ])("rejects %o", (change) => {
    expect(EstimateInputSchema.safeParse({ ...estimate, ...change }).success).toBe(false);
  });
});
