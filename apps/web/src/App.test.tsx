import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { resolveHostPlatform } from "./lib/host-platform";
import { makePlatform, SAMPLE_PLATFORMS } from "./test/platforms";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function mockApiFor(slug: string, name: string) {
  const detail = makePlatform({ slug, name, category: "Cloud", price: 15 });
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith(`/api/platforms/${slug}`)) {
      return new Response(JSON.stringify({ data: detail }), { status: 200 });
    }
    return new Response(JSON.stringify({ data: SAMPLE_PLATFORMS }), { status: 200 });
  });
}

describe("resolveHostPlatform", () => {
  it("normalizes whitespace, case and short names", () => {
    expect(resolveHostPlatform("  AMPLIFY ")).toBe("aws-amplify");
    expect(resolveHostPlatform("digitalocean")).toBe("digitalocean-app-platform");
    expect(resolveHostPlatform("vercel")).toBe("vercel");
    expect(resolveHostPlatform("unknown")).toBeNull();
    expect(resolveHostPlatform("")).toBeNull();
  });
});

describe("App with VITE_HOST_PLATFORM", () => {
  it("renders the host platform landing on / when VITE_HOST_PLATFORM is valid", async () => {
    vi.stubEnv("VITE_HOST_PLATFORM", "amplify");
    const fetchMock = mockApiFor("aws-amplify", "AWS Amplify (Gen 2)");

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole("heading", { level: 1, name: "AWS Amplify (Gen 2)" })).toBeTruthy();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/platforms\/aws-amplify$/);
  });

  it("falls back to HomePage on / when VITE_HOST_PLATFORM is missing or invalid", async () => {
    vi.stubEnv("VITE_HOST_PLATFORM", "not-a-platform");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ data: SAMPLE_PLATFORMS }), { status: 200 })
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole("table", { name: "Comparativa de plataformas de despliegue" })).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 1, name: "AWS Amplify (Gen 2)" })).toBeNull();
  });
});
