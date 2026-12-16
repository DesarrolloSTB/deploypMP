import type { z } from "zod";
import type {
  EstimateInputSchema,
  PlanTierSchema,
  PlatformCategorySchema,
  PlatformFiltersSchema,
  PlatformPricingSchema,
  PlatformSchema
} from "./schemas.js";

export type PlatformCategory = z.infer<typeof PlatformCategorySchema>;
export type PlanTier = z.infer<typeof PlanTierSchema>;
export type Environment = "qa" | "prod";
export type PlatformPricing = z.infer<typeof PlatformPricingSchema>;
export type Platform = z.infer<typeof PlatformSchema>;
export type PlatformFilters = z.infer<typeof PlatformFiltersSchema>;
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
