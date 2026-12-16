import { describe, expect, it } from "vitest";
import { makePlatform } from "../test/platforms";
import { hasActiveFilters, matchesSearch, readFilters, toApiParams, writeFilters } from "./filters";

describe("readFilters", () => {
  it("reads every filter from the URL", () => {
    const filters = readFilters(
      new URLSearchParams("category=PaaS&maxMonthlyUsd=10&supportsDocker=true&freeTier=true&q=api&sort=price&dir=desc")
    );
    expect(filters).toEqual({
      category: "PaaS",
      maxMonthlyUsd: 10,
      supportsDocker: true,
      freeTier: true,
      q: "api",
      sort: { key: "price", direction: "desc" }
    });
  });

  it("ignores invalid values", () => {
    expect(readFilters(new URLSearchParams("category=xyz&maxMonthlyUsd=abc&supportsDocker=yes"))).toEqual({ q: "" });
  });
});

describe("toApiParams and writeFilters", () => {
  it("sends only the API filters that have a value", () => {
    expect(toApiParams({ category: "PaaS", supportsDocker: true }).toString()).toBe(
      "category=PaaS&supportsDocker=true"
    );
    expect(toApiParams({}).toString()).toBe("");
  });

  it("keeps search and sort in the URL but not in the API query", () => {
    const filters = { category: "Cloud" as const, q: "aws", sort: { key: "name" as const, direction: "asc" as const } };
    expect(writeFilters(filters).toString()).toBe("category=Cloud&q=aws&sort=name&dir=asc");
    expect(toApiParams(filters).toString()).toBe("category=Cloud");
  });

  it("does not count the sort alone as an active filter", () => {
    expect(hasActiveFilters({ q: "", sort: { key: "price", direction: "asc" } })).toBe(false);
    expect(hasActiveFilters({ q: "", freeTier: true })).toBe(true);
  });
});

describe("matchesSearch", () => {
  const platform = makePlatform({ slug: "s", name: "Supabase", category: "Backend as a Service", price: 25, strengths: ["PostgreSQL"] });

  it("matches name and strengths without case", () => {
    expect(matchesSearch(platform, "supa")).toBe(true);
    expect(matchesSearch(platform, "postgresql")).toBe(true);
    expect(matchesSearch(platform, "  ")).toBe(true);
    expect(matchesSearch(platform, "docker swarm")).toBe(false);
  });
});
