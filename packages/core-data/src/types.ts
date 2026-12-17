import type { z } from "zod";
import type {
  CostInputSchema,
  EnvironmentSchema,
  PlatformCategorySchema,
  PlatformFiltersSchema,
  PlatformPricingSchema,
  PlatformSchema
} from "./schemas.js";

export type PlatformCategory = z.infer<typeof PlatformCategorySchema>;
export type Environment = z.infer<typeof EnvironmentSchema>;
export type PlatformPricing = z.infer<typeof PlatformPricingSchema>;
export type Platform = z.infer<typeof PlatformSchema>;
export type PlatformFilters = z.infer<typeof PlatformFiltersSchema>;
export type CostInput = z.infer<typeof CostInputSchema>;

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
