import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { buildApp } from "./app.js";

describe("buildApp with SERVE_STATIC", () => {
  const webRoot = mkdtempSync(join(tmpdir(), "web-"));
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    writeFileSync(join(webRoot, "index.html"), "<title>web</title>");
    vi.stubEnv("SERVE_STATIC", "true");
    app = await buildApp(webRoot);
  });

  afterAll(async () => {
    await app.close();
    vi.unstubAllEnvs();
    rmSync(webRoot, { recursive: true });
  });

  it.each(["/", "/estimate", "/platforms/vercel"])("returns the web for %s", async (url) => {
    const response = await app.inject(url);

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe("<title>web</title>");
  });

  it("keeps the API answers as JSON", async () => {
    const health = await app.inject("/health");
    const missing = await app.inject("/api/unknown");

    expect(health.json().status).toBe("ok");
    expect(missing.statusCode).toBe(404);
    expect(missing.json().error).toBe("Ruta no encontrada.");
  });
});
