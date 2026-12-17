import { createServer } from "node:http";
import type { AddressInfo, Server } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import handler from "./vercel.js";

describe("Vercel Function handler", () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    // Same call that Vercel makes: a plain Node request and response.
    server = createServer((req, res) => void handler(req, res));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("answers /health", async () => {
    const response = await fetch(`${baseUrl}/health`);

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok" });
  });

  it("answers /api/platforms with the catalog", async () => {
    const response = await fetch(`${baseUrl}/api/platforms`);
    const body = (await response.json()) as { data: { slug: string }[] };

    expect(response.status).toBe(200);
    expect(body.data.map((platform) => platform.slug)).toContain("vercel");
  });

  it("answers POST /api/estimate", async () => {
    const response = await fetch(`${baseUrl}/api/estimate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platformId: "vercel",
        instances: 1,
        bandwidthGb: 10,
        buildMinutes: 0,
        environments: ["qa", "prod"]
      })
    });
    const body = (await response.json()) as { data: { platformId: string } };

    expect(response.status).toBe(200);
    expect(body.data.platformId).toBe("vercel");
  });

  it("keeps the JSON 404 for unknown routes", async () => {
    const response = await fetch(`${baseUrl}/api/unknown`);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Ruta no encontrada.", statusCode: 404 });
  });

  it("reuses the same app on the next request", async () => {
    const first = await fetch(`${baseUrl}/health`);
    const second = await fetch(`${baseUrl}/health`);

    expect([first.status, second.status]).toEqual([200, 200]);
  });
});
