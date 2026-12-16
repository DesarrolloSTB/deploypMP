import type { CostEstimate, CostInput, Platform } from "./types.js";

const roundUsd = (value: number) => Math.round(value * 100) / 100;

/** Price of the units above the allowance. A null price means that the provider does not bill them. */
const extraUsd = (used: number, included: number, unitUsd: number | null) =>
  roundUsd(Math.max(0, used - included) * (unitUsd ?? 0));

/**
 * Monthly cost of the production plan. Usage is per environment, and the environments share the
 * allowance. Serverless providers charge one plan per account; the others charge each instance.
 */
export function estimateCost(platform: Platform, input: CostInput): CostEstimate {
  const { productionMonthlyUsd, usage } = platform.pricing;
  const { serverless } = platform.features;
  const planUsd = serverless ? productionMonthlyUsd : 0;
  const instancesUsd = serverless ? 0 : productionMonthlyUsd * input.instances;
  const share = input.environments.length;

  const bandwidthUsd = extraUsd(
    input.bandwidthGb,
    usage.includedBandwidthGb / share,
    usage.bandwidthGbUsd
  );
  const buildUsd = extraUsd(
    input.buildMinutes,
    usage.includedBuildMinutes / share,
    usage.buildMinuteUsd
  );
  const totalUsd = roundUsd(instancesUsd + bandwidthUsd + buildUsd);

  return {
    platformId: platform.slug,
    currency: "USD",
    planUsd,
    breakdown: input.environments.map((environment) => ({
      environment,
      instancesUsd,
      bandwidthUsd,
      buildUsd,
      totalUsd
    })),
    monthlyTotal: roundUsd(planUsd + totalUsd * share)
  };
}
