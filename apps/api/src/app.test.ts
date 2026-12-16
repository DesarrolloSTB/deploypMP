import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "./app.js";

const estimate = {
  platformId: "render",
  instances: 1,
  bandwidthGb: 0,
  buildMinutes: 0,
  environments: ["qa", "prod"]
};

describe("buildApp", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    app = await buildApp();
  });

  afterEach(() => app.close());

  it("reports status, environment and package version in /health", async () => {
    const { version } = JSON.parse(readFileSync("package.json", "utf8"));

    const response = await app.inject("/health");

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok", env: "local", version });
  });

  it("allows only the configured origin", async () => {
    const allowed = await app.inject({
      url: "/health",
      headers: { origin: "http://localhost:5173" }
    });
    const other = await app.inject({ url: "/health", headers: { origin: "https://other.test" } });

    expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(other.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("returns 404 JSON for an unknown route", async () => {
    const response = await app.inject("/unknown");

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ error: "Ruta no encontrada.", statusCode: 404 });
  });

  it("hides the error details in a 500", async () => {
    app.get("/boom", () => {
      throw new Error("secret detail");
    });

    const response = await app.inject("/boom");

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({ error: "Error interno del servidor.", statusCode: 500 });
  });

  it("lists the 8 platforms", async () => {
    const response = await app.inject("/api/platforms");

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toHaveLength(8);
  });

  it("reads the filters from the query string", async () => {
    const response = await app.inject("/api/platforms?category=PaaS&maxMonthlyUsd=5&freeTier=true");

    expect(response.json().data.map((platform: { slug: string }) => platform.slug)).toEqual([
      "railway",
      "digitalocean-app-platform"
    ]);
  });

  it.each(["category=FOO", "maxMonthlyUsd=abc", "freeTier=maybe"])(
    "returns 400 for ?%s",
    async (query) => {
      const response = await app.inject(`/api/platforms?${query}`);

      expect(response.statusCode).toBe(400);
      expect(response.json().error).toContain(query.split("=")[0]);
    }
  );

  it("returns one platform, or 404 when it does not exist", async () => {
    const found = await app.inject("/api/platforms/vercel");
    const missing = await app.inject("/api/platforms/unknown");

    expect(found.statusCode).toBe(200);
    expect(found.json().data.slug).toBe("vercel");
    expect(missing.statusCode).toBe(404);
  });

  it("estimates the cost of one platform per environment", async () => {
    const response = await app.inject({ method: "POST", url: "/api/estimate", body: estimate });

    expect(response.statusCode).toBe(200);
    expect(response.json().data).toMatchObject({
      platformId: "render",
      currency: "USD",
      monthlyTotal: 14
    });
    expect(response.json().data.breakdown).toHaveLength(2);
  });

  it.each([
    [400, "negative usage", { ...estimate, bandwidthGb: -1 }],
    [400, "a repeated environment", { ...estimate, environments: ["qa", "qa"] }],
    [400, "an empty body", undefined],
    [404, "an unknown platform", { ...estimate, platformId: "unknown" }]
  ])("returns %i for %s", async (statusCode, _case, body) => {
    const response = await app.inject({ method: "POST", url: "/api/estimate", body });

    expect(response.statusCode).toBe(statusCode);
  });

  it("compares the entry price of the 8 platforms", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/estimate/compare",
      body: { tier: "production", projects: 1, environments: 1 }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.estimates).toHaveLength(8);
  });
});
