export type PlatformCategory =
  | "Frontend"
  | "PaaS"
  | "Cloud"
  | "Backend as a Service";

export type PlanTier = "hobby" | "production";

export interface PlatformPricing {
  hobbyMonthlyUsd: number;
  productionMonthlyUsd: number;
  model: string;
  caveat: string;
  officialUrl: string;
}

export interface Platform {
  slug: string;
  name: string;
  category: PlatformCategory;
  tagline: string;
  philosophy: string;
  bestFor: string;
  strengths: string[];
  tradeoffs: string[];
  pricing: PlatformPricing;
  features: {
    frontend: boolean;
    backend: boolean;
    database: boolean;
    serverless: boolean;
    freeTier: boolean;
  };
}

export interface EstimateInput {
  tier: PlanTier;
  projects: number;
  environments: number;
}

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
