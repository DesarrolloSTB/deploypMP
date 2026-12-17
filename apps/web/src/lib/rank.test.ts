import type { CostEstimate } from "@deploypmp/core-data";
import { describe, expect, it } from "vitest";
import { SAMPLE_PLATFORMS } from "../test/platforms";
import { rankEstimates } from "./rank";

const estimate = (platformId: string, monthlyTotal: number): CostEstimate => ({
  platformId,
  currency: "USD",
  planUsd: 0,
  breakdown: [],
  monthlyTotal
});

const platforms = SAMPLE_PLATFORMS;

describe("rankEstimates", () => {
  it("orders from cheapest to most expensive and numbers the ranks", () => {
    const ranked = rankEstimates([estimate("vercel", 24.2), estimate("render", 7), estimate("railway", 10)], platforms);
    expect(ranked.map((item) => [item.rank, item.platform.name])).toEqual([
      [1, "Render"],
      [2, "Railway"],
      [3, "Vercel"]
    ]);
  });

  it("gives the extra cost compared with the cheapest platform", () => {
    const ranked = rankEstimates([estimate("vercel", 24.2), estimate("render", 7)], platforms);
    expect(ranked.map((item) => item.diffUsd)).toEqual([0, 17.2]);
  });

  it("orders ties by name and falls back to the slug for unknown platforms", () => {
    const ranked = rankEstimates([estimate("vercel", 20), estimate("render", 20), estimate("other", 5)], platforms);
    expect(ranked.map((item) => item.platform.name)).toEqual(["other", "Render", "Vercel"]);
  });
});
