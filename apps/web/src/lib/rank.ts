import type { CostEstimate, Platform } from "@deploypmp/core-data";

export interface RankedEstimate {
  rank: number;
  platform: Pick<Platform, "slug" | "name">;
  estimate: CostEstimate;
  /** Extra cost per month compared with the cheapest platform (0 for the first one). */
  diffUsd: number;
}

/**
 * Orders the estimates from cheapest to most expensive (DEP-74).
 * Ties are ordered by platform name. Platforms not in the list use their slug as name.
 */
export function rankEstimates(estimates: CostEstimate[], platforms: Platform[]): RankedEstimate[] {
  const named = estimates.map((estimate) => {
    const platform = platforms.find((item) => item.slug === estimate.platformId);
    return { estimate, platform: { slug: estimate.platformId, name: platform?.name ?? estimate.platformId } };
  });
  named.sort(
    (a, b) =>
      a.estimate.monthlyTotal - b.estimate.monthlyTotal ||
      a.platform.name.localeCompare(b.platform.name, "es")
  );
  const cheapest = named[0]?.estimate.monthlyTotal ?? 0;
  return named.map((item, index) => ({
    ...item,
    rank: index + 1,
    diffUsd: Math.round((item.estimate.monthlyTotal - cheapest) * 100) / 100
  }));
}
