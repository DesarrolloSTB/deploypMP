import { describe, expect, it } from "vitest";
import { estimateMonthlyCost } from "./calculator.js";
import { PLATFORMS } from "./platforms.js";

describe("estimateMonthlyCost", () => {
  it("calculates and sorts monthly costs for hobby tier", () => {
    const result = estimateMonthlyCost({
      tier: "hobby",
      projects: 2,
      environments: 2
    });

    expect(result.estimates).toHaveLength(PLATFORMS.length);
    for (let i = 1; i < result.estimates.length; i += 1) {
      expect(result.estimates[i].monthlyUsd).toBeGreaterThanOrEqual(
        result.estimates[i - 1].monthlyUsd
      );
    }
    const first = result.estimates[0];
    expect(first.monthlyUsd).toBe(first.unitMonthlyUsd * 2 * 2);
  });

  it("uses production pricing when tier is production", () => {
    const result = estimateMonthlyCost({
      tier: "production",
      projects: 1,
      environments: 1
    });

    const vercel = PLATFORMS.find((p) => p.slug === "vercel");
    const vercelEstimate = result.estimates.find((e) => e.slug === "vercel");
    expect(vercelEstimate?.unitMonthlyUsd).toBe(vercel?.pricing.productionMonthlyUsd);
  });

  it("throws RangeError for out-of-range projects or environments", () => {
    expect(() => estimateMonthlyCost({ tier: "hobby", projects: 0, environments: 1 })).toThrow(
      RangeError
    );
    expect(() => estimateMonthlyCost({ tier: "hobby", projects: 21, environments: 1 })).toThrow(
      RangeError
    );
    expect(() => estimateMonthlyCost({ tier: "hobby", projects: 1, environments: 4 })).toThrow(
      RangeError
    );
  });
});
