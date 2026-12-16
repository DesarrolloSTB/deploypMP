const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export async function getData<T>(
  path: string,
  signal?: AbortSignal,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, signal });
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok) {
    throw new Error(result.error ?? `La API respondió con estado ${response.status}.`);
  }
  if (result.data === undefined) {
    throw new Error("La respuesta de la API no contiene datos.");
  }

  return result.data;
}
