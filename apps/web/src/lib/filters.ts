import type { PlatformCategory, PlatformFilters } from "@deploypmp/core-data";
import { readSort, writeSort, type SortState } from "./sort";

/** Categories offered as filter chips, in display order. */
export const CATEGORIES: PlatformCategory[] = ["Frontend", "PaaS", "Cloud", "Backend as a Service"];

/** Options of the "Precio máximo" select, in USD per month. */
export const MAX_PRICE_OPTIONS = [5, 10, 20, 25];

/** State kept in the URL: the API filters, the free-text search and the table sort. */
export interface UrlFilters extends PlatformFilters {
  q: string;
  sort?: SortState;
}

export const EMPTY_FILTERS: UrlFilters = { q: "" };

function isCategory(value: string | null): value is PlatformCategory {
  return value !== null && (CATEGORIES as string[]).includes(value);
}

/**
 * Reads the filters from the URL search params.
 * Unknown or invalid values are ignored, so a broken link still opens the page.
 */
export function readFilters(params: URLSearchParams): UrlFilters {
  const filters: UrlFilters = { q: params.get("q") ?? "" };

  const category = params.get("category");
  if (isCategory(category)) filters.category = category;

  const maxPrice = params.get("maxMonthlyUsd");
  if (maxPrice !== null && maxPrice.trim() !== "") {
    const value = Number(maxPrice);
    if (Number.isFinite(value) && value >= 0) filters.maxMonthlyUsd = value;
  }

  if (params.get("supportsDocker") === "true") filters.supportsDocker = true;
  if (params.get("freeTier") === "true") filters.freeTier = true;

  const sort = readSort(params);
  if (sort) filters.sort = sort;

  return filters;
}

/** Builds the API query params. Only filters with a value are added. */
export function toApiParams(filters: PlatformFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.maxMonthlyUsd !== undefined) params.set("maxMonthlyUsd", String(filters.maxMonthlyUsd));
  if (filters.supportsDocker) params.set("supportsDocker", "true");
  if (filters.freeTier) params.set("freeTier", "true");
  return params;
}

/** Builds the URL search params: the API filters, "q" when there is a search, and the sort. */
export function writeFilters(filters: UrlFilters): URLSearchParams {
  const params = toApiParams(filters);
  const q = filters.q.trim() === "" ? "" : filters.q;
  if (q) params.set("q", q);
  writeSort(params, filters.sort);
  return params;
}

/** True when a filter or a search is active. The sort alone does not count. */
export function hasActiveFilters(filters: UrlFilters): boolean {
  return writeFilters({ ...filters, sort: undefined }).toString() !== "";
}

/** Case-insensitive text search over the descriptive fields of a platform. */
export function matchesSearch(
  platform: {
    name: string;
    tagline: string;
    bestFor: string;
    philosophy: string;
    strengths: string[];
    tradeoffs: string[];
  },
  q: string
): boolean {
  const needle = q.trim().toLocaleLowerCase("es");
  if (!needle) return true;
  return [
    platform.name,
    platform.tagline,
    platform.bestFor,
    platform.philosophy,
    ...platform.strengths,
    ...platform.tradeoffs
  ]
    .join(" ")
    .toLocaleLowerCase("es")
    .includes(needle);
}
