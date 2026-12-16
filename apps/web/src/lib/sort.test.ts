import { describe, expect, it } from "vitest";
import { SAMPLE_PLATFORMS, makePlatform } from "../test/platforms";
import { ariaSort, nextSort, readSort, sortPlatforms, writeSort } from "./sort";

const names = (list: { name: string }[]) => list.map((p) => p.name);

describe("sortPlatforms", () => {
  it("keeps the API order when there is no sort", () => {
    expect(names(sortPlatforms(SAMPLE_PLATFORMS, undefined))).toEqual([
      "Vercel",
      "Render",
      "Railway",
      "Supabase"
    ]);
  });

  it("sorts by name in both directions", () => {
    expect(names(sortPlatforms(SAMPLE_PLATFORMS, { key: "name", direction: "asc" }))).toEqual([
      "Railway",
      "Render",
      "Supabase",
      "Vercel"
    ]);
    expect(names(sortPlatforms(SAMPLE_PLATFORMS, { key: "name", direction: "desc" }))).toEqual([
      "Vercel",
      "Supabase",
      "Render",
      "Railway"
    ]);
  });

  it("sorts by base price in both directions", () => {
    expect(names(sortPlatforms(SAMPLE_PLATFORMS, { key: "price", direction: "asc" }))).toEqual([
      "Railway",
      "Render",
      "Vercel",
      "Supabase"
    ]);
    expect(names(sortPlatforms(SAMPLE_PLATFORMS, { key: "price", direction: "desc" }))).toEqual([
      "Supabase",
      "Vercel",
      "Render",
      "Railway"
    ]);
  });

  it("orders equal prices by name", () => {
    const list = [
      makePlatform({ slug: "b", name: "Beta", category: "PaaS", price: 5 }),
      makePlatform({ slug: "a", name: "Alpha", category: "PaaS", price: 5 })
    ];
    expect(names(sortPlatforms(list, { key: "price", direction: "desc" }))).toEqual(["Alpha", "Beta"]);
  });

  it("does not change the original list", () => {
    const copy = [...SAMPLE_PLATFORMS];
    sortPlatforms(SAMPLE_PLATFORMS, { key: "name", direction: "asc" });
    expect(SAMPLE_PLATFORMS).toEqual(copy);
  });
});

describe("nextSort and ariaSort", () => {
  it("starts ascending and toggles on the same column", () => {
    const first = nextSort(undefined, "price");
    expect(first).toEqual({ key: "price", direction: "asc" });
    expect(nextSort(first, "price")).toEqual({ key: "price", direction: "desc" });
    expect(nextSort(first, "name")).toEqual({ key: "name", direction: "asc" });
  });

  it("returns the aria-sort value for each header", () => {
    const sort = { key: "name", direction: "desc" } as const;
    expect(ariaSort(sort, "name")).toBe("descending");
    expect(ariaSort(sort, "price")).toBe("none");
    expect(ariaSort(undefined, "name")).toBe("none");
  });
});

describe("readSort and writeSort", () => {
  it("reads a valid sort from the URL", () => {
    expect(readSort(new URLSearchParams("sort=price&dir=desc"))).toEqual({ key: "price", direction: "desc" });
    expect(readSort(new URLSearchParams("sort=name"))).toEqual({ key: "name", direction: "asc" });
  });

  it("ignores an invalid sort", () => {
    expect(readSort(new URLSearchParams("sort=bogus&dir=up"))).toBeUndefined();
  });

  it("writes the sort to the URL", () => {
    const params = new URLSearchParams();
    writeSort(params, { key: "name", direction: "asc" });
    expect(params.toString()).toBe("sort=name&dir=asc");
  });
});
