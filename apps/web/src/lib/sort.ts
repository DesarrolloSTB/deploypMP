import type { Platform } from "@deploypmp/core-data";

export type SortKey = "name" | "price";
export type SortDirection = "asc" | "desc";

export interface SortState {
  key: SortKey;
  direction: SortDirection;
}

const SORT_KEYS: SortKey[] = ["name", "price"];

/** Reads ?sort=name|price&dir=asc|desc. Returns undefined when there is no valid sort. */
export function readSort(params: URLSearchParams): SortState | undefined {
  const key = params.get("sort");
  if (key === null || !(SORT_KEYS as string[]).includes(key)) return undefined;
  const direction: SortDirection = params.get("dir") === "desc" ? "desc" : "asc";
  return { key: key as SortKey, direction };
}

/** Adds sort and dir to the params when there is a sort. */
export function writeSort(params: URLSearchParams, sort: SortState | undefined): void {
  if (!sort) return;
  params.set("sort", sort.key);
  params.set("dir", sort.direction);
}

/**
 * Next sort after a click on a column header:
 * a new column starts ascending, the same column switches direction.
 */
export function nextSort(current: SortState | undefined, key: SortKey): SortState {
  if (current?.key === key) {
    return { key, direction: current.direction === "asc" ? "desc" : "asc" };
  }
  return { key, direction: "asc" };
}

const byName = (a: Platform, b: Platform) =>
  a.name.localeCompare(b.name, "es", { sensitivity: "base" });

/** Returns a sorted copy. Without a sort the API order is kept. Price ties are ordered by name. */
export function sortPlatforms(platforms: Platform[], sort: SortState | undefined): Platform[] {
  if (!sort) return platforms;
  const factor = sort.direction === "asc" ? 1 : -1;
  return [...platforms].sort((a, b) => {
    if (sort.key === "name") return factor * byName(a, b);
    const diff = a.pricing.productionMonthlyUsd - b.pricing.productionMonthlyUsd;
    return diff !== 0 ? factor * diff : byName(a, b);
  });
}

/** Value for the aria-sort attribute of a column header. */
export function ariaSort(
  sort: SortState | undefined,
  key: SortKey
): "ascending" | "descending" | "none" {
  if (sort?.key !== key) return "none";
  return sort.direction === "asc" ? "ascending" : "descending";
}
