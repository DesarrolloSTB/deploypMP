import type {
  CostEstimate,
  CostInput,
  EstimateInput,
  EstimateResult,
  Platform,
  PlatformFilters
} from "@deploypmp/core-data";
import { ApiError } from "./api-error";
import { toApiParams } from "./filters";

export { ApiError };

/** Shape of every API response: { data } on success, { error } on failure. */
interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

function getBaseUrl(): string {
  return (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${getBaseUrl()}${path}`, { ...init, headers });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "No se pudo conectar con la API.",
      0
    );
  }

  let body: ApiResponse<T> | null;
  try {
    body = (await response.json()) as ApiResponse<T>;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message =
      body?.message ?? body?.error ?? `La API respondió con estado ${response.status}.`;
    throw new ApiError(message, response.status);
  }
  if (body?.data === undefined) {
    throw new ApiError("La respuesta de la API no contiene datos.", response.status);
  }

  return body.data;
}

/**
 * GET /api/platforms
 * Only the filters with a value are sent, e.g. /api/platforms?category=PaaS&supportsDocker=true
 */
export function fetchPlatforms(
  filters: PlatformFilters = {},
  signal?: AbortSignal
): Promise<Platform[]> {
  const query = toApiParams(filters).toString();
  return request<Platform[]>(`/api/platforms${query ? `?${query}` : ""}`, { signal });
}

/** GET /api/platforms/:slug */
export function fetchPlatform(slug: string, signal?: AbortSignal): Promise<Platform> {
  return request<Platform>(`/api/platforms/${encodeURIComponent(slug)}`, { signal });
}

/** POST /api/estimate/compare */
export function estimateCost(
  input: EstimateInput,
  signal?: AbortSignal
): Promise<EstimateResult> {
  return request<EstimateResult>("/api/estimate/compare", {
    method: "POST",
    body: JSON.stringify(input),
    signal
  });
}

/** POST /api/estimate: monthly cost of one platform with a QA/PROD breakdown. */
export function estimatePlatformCost(input: CostInput, signal?: AbortSignal): Promise<CostEstimate> {
  return request<CostEstimate>("/api/estimate", {
    method: "POST",
    body: JSON.stringify(input),
    signal
  });
}
