import { describe, expect, it } from "vitest";
import { filterPlatforms } from "./filter.js";
import type { PlatformFilters } from "./types.js";

const slugs = (filters: PlatformFilters) =>
  filterPlatforms(filters)
    .map((platform) => platform.slug)
    .sort();

describe("filterPlatforms", () => {
  it("returns the 8 platforms without filters", () => {
    expect(slugs({})).toHaveLength(8);
  });

  it("filters by category", () => {
    expect(slugs({ category: "PaaS" })).toEqual([
      "digitalocean-app-platform",
      "heroku",
      "railway",
      "render"
    ]);
  });

  it("includes the platforms that cost exactly the maximum", () => {
    expect(slugs({ maxMonthlyUsd: 5 })).toEqual(["digitalocean-app-platform", "railway"]);
  });

  it("treats false as a filter, not as missing", () => {
    expect(slugs({ supportsDocker: false })).toEqual(["aws-amplify", "netlify", "supabase"]);
    expect(slugs({ freeTier: false })).toEqual(["heroku"]);
  });

  it("combines all the filters", () => {
    expect(
      slugs({ category: "PaaS", maxMonthlyUsd: 7, supportsDocker: true, freeTier: true })
    ).toEqual(["digitalocean-app-platform", "railway", "render"]);
  });
});
