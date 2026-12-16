import { PLATFORMS } from "./platforms.js";
import type { Platform, PlatformFilters } from "./types.js";

/** Returns the platforms that match every given filter. */
export function filterPlatforms(filters: PlatformFilters): Platform[] {
  const { category, maxMonthlyUsd, supportsDocker, freeTier } = filters;

  return PLATFORMS.filter(
    ({ category: platformCategory, pricing, features }) =>
      (category === undefined || platformCategory === category) &&
      (maxMonthlyUsd === undefined || pricing.productionMonthlyUsd <= maxMonthlyUsd) &&
      (supportsDocker === undefined || features.docker === supportsDocker) &&
      (freeTier === undefined || features.freeTier === freeTier)
  );
}
