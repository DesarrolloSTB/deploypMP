import type { CostEstimate, CostInput, Environment } from "@deploypmp/core-data";
import { vi } from "vitest";
import { SAMPLE_PLATFORMS } from "./platforms";

/**
 * Builds a predictable estimate for tests: each environment costs
 * (platform price x instances) / 10, so cheaper platforms stay cheaper.
 */
export function makeEstimate(input: CostInput, planUsd = 0): CostEstimate {
  const price = SAMPLE_PLATFORMS.find((p) => p.slug === input.platformId)?.pricing.productionMonthlyUsd ?? 1;
  const breakdown = input.environments.map((environment: Environment) => {
    const instancesUsd = (price * input.instances) / 10;
    return { environment, instancesUsd, bandwidthUsd: 1, buildUsd: 0.5, totalUsd: instancesUsd + 1.5 };
  });
  const monthlyTotal = planUsd + breakdown.reduce((sum, row) => sum + row.totalUsd, 0);
  return { platformId: input.platformId, currency: "USD", planUsd, breakdown, monthlyTotal };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/**
 * Fake API for the estimator page:
 * GET /api/platforms returns SAMPLE_PLATFORMS and POST /api/estimate uses makeEstimate.
 * Pass onEstimate to answer the POST in another way (for example a 400 or a 500).
 */
export function mockEstimatorApi(onEstimate?: (input: CostInput) => Response | undefined) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
    const path = String(url).replace(/^.*\/api/, "/api");
    if (path.startsWith("/api/platforms")) return json({ data: SAMPLE_PLATFORMS });
    if (path === "/api/estimate" && init?.method === "POST") {
      const input = JSON.parse(String(init.body)) as CostInput;
      return onEstimate?.(input) ?? json({ data: makeEstimate(input) });
    }
    return json({ error: "Not found", statusCode: 404 }, 404);
  });
}

/** Bodies of every POST /api/estimate the page sent. */
export function estimateBodies(fetchMock: ReturnType<typeof mockEstimatorApi>): CostInput[] {
  return fetchMock.mock.calls
    .filter(([, init]) => init?.method === "POST")
    .map(([, init]) => JSON.parse(String(init?.body)) as CostInput);
}

export { json as jsonResponse };
