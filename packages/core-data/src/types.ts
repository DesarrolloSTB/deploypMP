import type { z } from "zod";
import type {
  CostInputSchema,
  EnvironmentSchema,
  EstimateInputSchema,
  PlanTierSchema,
  PlatformCategorySchema,
  PlatformFiltersSchema,
  PlatformPricingSchema,
  PlatformSchema
} from "./schemas.js";

export type PlatformCategory = z.infer<typeof PlatformCategorySchema>;
export type PlanTier = z.infer<typeof PlanTierSchema>;
export type Environment = z.infer<typeof EnvironmentSchema>;
export type PlatformPricing = z.infer<typeof PlatformPricingSchema>;
export type Platform = z.infer<typeof PlatformSchema>;
export type PlatformFilters = z.infer<typeof PlatformFiltersSchema>;
export type CostInput = z.infer<typeof CostInputSchema>;
export type EstimateInput = z.infer<typeof EstimateInputSchema>;

export interface PlatformEstimate {
  slug: string;
  name: string;
  monthlyUsd: number;
  unitMonthlyUsd: number;
}

export interface EstimateResult extends EstimateInput {
  estimates: PlatformEstimate[];
  assumptions: string[];
}

export interface EnvironmentCost {
  environment: Environment;
  instancesUsd: number;
  bandwidthUsd: number;
  buildUsd: number;
  totalUsd: number;
}

export interface CostEstimate {
  platformId: string;
  currency: "USD";
  planUsd: number;
  breakdown: EnvironmentCost[];
  monthlyTotal: number;
}
