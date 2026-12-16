import { describe, expect, it } from "vitest";
import { estimateCost } from "./cost.js";
import { PLATFORMS } from "./platforms.js";
import type { CostInput } from "./types.js";

function estimate(slug: string, change: Partial<CostInput> = {}) {
  const platform = PLATFORMS.find((entry) => entry.slug === slug)!;
  return estimateCost(platform, {
    platformId: slug,
    instances: 1,
    bandwidthGb: 0,
    buildMinutes: 0,
    environments: ["prod"],
    ...change
  });
}

describe("estimateCost", () => {
  it("charges only the instance with zero usage", () => {
    expect(estimate("render")).toEqual({
      platformId: "render",
      currency: "USD",
      planUsd: 0,
      breakdown: [
        { environment: "prod", instancesUsd: 7, bandwidthUsd: 0, buildUsd: 0, totalUsd: 7 }
      ],
      monthlyTotal: 7
    });
  });

  it("does not charge usage inside the allowance", () => {
    expect(estimate("render", { bandwidthGb: 5, buildMinutes: 500 }).monthlyTotal).toBe(7);
  });

  it("charges only the usage above the allowance", () => {
    const [prod] = estimate("render", { bandwidthGb: 15, buildMinutes: 700 }).breakdown;

    expect(prod).toMatchObject({ bandwidthUsd: 1.5, buildUsd: 1, totalUsd: 9.5 });
  });

  it("returns one item per environment, sharing the allowance", () => {
    const { breakdown, monthlyTotal } = estimate("render", {
      bandwidthGb: 12.5,
      environments: ["qa", "prod"]
    });

    expect(breakdown.map((item) => item.environment)).toEqual(["qa", "prod"]);
    expect(breakdown[0].bandwidthUsd).toBe(1.5);
    expect(monthlyTotal).toBe(17);
  });

  it("charges a serverless plan once for both environments", () => {
    const result = estimate("vercel", { instances: 3, environments: ["qa", "prod"] });

    expect(result).toMatchObject({ planUsd: 20, monthlyTotal: 20 });
  });

  it("adds nothing when the provider does not publish a unit price", () => {
    expect(estimate("heroku", { instances: 2, bandwidthGb: 5000 }).monthlyTotal).toBe(14);
  });
});
