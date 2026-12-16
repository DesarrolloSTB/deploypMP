import { z } from "zod";

export const PlatformCategorySchema = z.enum(["Frontend", "PaaS", "Cloud", "Backend as a Service"]);

export const EnvironmentSchema = z.enum(["qa", "prod"]);

export const PlanTierSchema = z.enum(["hobby", "production"]);

export const PlatformPricingSchema = z.object({
  hobbyMonthlyUsd: z.number().nonnegative(),
  productionMonthlyUsd: z.number().nonnegative(),
  model: z.string().min(1),
  caveat: z.string().min(1),
  // Allowances and unit prices of the production plan. null: the provider does not bill it per unit.
  usage: z.object({
    compute: z.string().min(1),
    includedBandwidthGb: z.number().nonnegative(),
    bandwidthGbUsd: z.number().nonnegative().nullable(),
    includedBuildMinutes: z.number().nonnegative(),
    buildMinuteUsd: z.number().nonnegative().nullable()
  }),
  officialUrl: z.url(),
  checkedAt: z.iso.date()
});

export const PlatformSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  category: PlatformCategorySchema,
  tagline: z.string().min(1),
  philosophy: z.string().min(1),
  bestFor: z.string().min(1),
  notFor: z.string().min(1),
  rules: z.array(z.string().min(1)).min(1),
  strengths: z.array(z.string().min(1)).min(1),
  tradeoffs: z.array(z.string().min(1)).min(1),
  pricing: PlatformPricingSchema,
  features: z.object({
    frontend: z.boolean(),
    backend: z.boolean(),
    database: z.boolean(),
    storage: z.boolean(),
    docker: z.boolean(),
    serverless: z.boolean(),
    freeTier: z.boolean()
  })
});

// Values arrive as text in the query string: "true", "10".
export const PlatformFiltersSchema = z.object({
  category: PlatformCategorySchema.optional(),
  maxMonthlyUsd: z.coerce.number().nonnegative().optional(),
  supportsDocker: z.stringbool().optional(),
  freeTier: z.stringbool().optional()
});

export const EstimateInputSchema = z.strictObject({
  tier: PlanTierSchema,
  projects: z.int().min(1).max(20),
  environments: z.int().min(1).max(3)
});

export const CostInputSchema = z.object({
  platformId: z.string().min(1),
  instances: z.int().min(1).max(20),
  bandwidthGb: z.number().nonnegative(),
  buildMinutes: z.number().nonnegative(),
  environments: z
    .array(EnvironmentSchema)
    .min(1)
    .refine((list) => new Set(list).size === list.length, "Repeated environment")
});
