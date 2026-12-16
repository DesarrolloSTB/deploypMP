import { ApiError } from "./api-error";

/** Text shown when a request fails with something that is not an Error. */
const FALLBACK_ERROR = "Ocurrió un error inesperado.";

/** Returns a readable message for any value thrown by a request. */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : FALLBACK_ERROR;
}

/**
 * A retry makes sense when the API could not be reached (status 0) or failed
 * on its side (5xx). It does not help for 4xx answers such as 404.
 */
export function canRetry(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true;
  return error.status === 0 || error.status >= 500;
}
