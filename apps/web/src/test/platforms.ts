import type { Platform, PlatformCategory } from "@deploypmp/core-data";

interface PlatformInput {
  slug: string;
  name: string;
  category: PlatformCategory;
  price: number;
  docker?: boolean;
  freeTier?: boolean;
  strengths?: string[];
}

/** Builds a complete test platform from the few fields the tests care about. */
export function makePlatform(input: PlatformInput): Platform {
  return {
    slug: input.slug,
    name: input.name,
    category: input.category,
    tagline: `${input.name} tagline`,
    whatIs: `${input.name} what is`,
    howItWorks: `${input.name} how it works`,
    philosophy: `${input.name} philosophy`,
    bestFor: `${input.name} best for`,
    notFor: `${input.name} not for`,
    deploySteps: ["step"],
    rules: ["rule"],
    strengths: input.strengths ?? ["strength"],
    tradeoffs: ["tradeoff"],
    pricing: {
      hobbyMonthlyUsd: 0,
      productionMonthlyUsd: input.price,
      model: "fixed",
      caveat: "test data",
      usage: {
        compute: "1 instance",
        includedBandwidthGb: 100,
        bandwidthGbUsd: null,
        includedBuildMinutes: 100,
        buildMinuteUsd: null
      },
      officialUrl: `https://example.com/${input.slug}`,
      checkedAt: "2026-12-01"
    },
    features: {
      frontend: true,
      backend: true,
      database: false,
      storage: false,
      docker: input.docker ?? true,
      serverless: false,
      freeTier: input.freeTier ?? true
    }
  };
}

export const SAMPLE_PLATFORMS: Platform[] = [
  makePlatform({ slug: "vercel", name: "Vercel", category: "Frontend", price: 20, docker: false }),
  makePlatform({ slug: "render", name: "Render", category: "PaaS", price: 7 }),
  makePlatform({ slug: "railway", name: "Railway", category: "PaaS", price: 5 }),
  makePlatform({
    slug: "supabase",
    name: "Supabase",
    category: "Backend as a Service",
    price: 25,
    docker: false,
    strengths: ["PostgreSQL"]
  })
];
