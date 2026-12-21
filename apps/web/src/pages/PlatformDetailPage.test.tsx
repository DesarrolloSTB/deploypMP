import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { makePlatform, SAMPLE_PLATFORMS } from "../test/platforms";
import { PlatformDetailPage, usageText } from "./PlatformDetailPage";

const render404 = () =>
  new Response(JSON.stringify({ error: "Plataforma no encontrada.", statusCode: 404 }), { status: 404 });

const PLATFORM = {
  ...makePlatform({ slug: "render", name: "Render", category: "PaaS", price: 7, strengths: ["Deploys desde Git"] }),
  notFor: "Sitios con mucha transferencia."
};

/** The comparison asks for the full list; the rest of the calls get the given answer. */
function mockPlatformApi(answer: () => Response) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) =>
    String(input).endsWith("/api/platforms")
      ? new Response(JSON.stringify({ data: SAMPLE_PLATFORMS }), { status: 200 })
      : answer()
  );
}

function renderDetail(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/platforms/${slug}`]}>
      <Routes>
        <Route path="/platforms/:id" element={<PlatformDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("PlatformDetailPage", () => {
  it("loads GET /api/platforms/:id and shows philosophy, when to use, when not to use and the source", async () => {
    const fetchMock = mockPlatformApi(() => new Response(JSON.stringify({ data: PLATFORM }), { status: 200 }));
    renderDetail("render");

    expect(await screen.findByRole("heading", { level: 1, name: "Render" })).toBeTruthy();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/platforms\/render$/);
    expect(screen.getByText("PaaS")).toBeTruthy();

    const section = (name: string) => screen.getByRole("region", { name });
    expect(within(section("Qué es")).getByText("Render what is")).toBeTruthy();
    expect(within(section("Cómo funciona")).getByText("Render how it works")).toBeTruthy();
    expect(within(section("Su filosofía")).getByText("Render philosophy")).toBeTruthy();
    expect(within(section("Cuándo elegirla")).getByText("Render best for")).toBeTruthy();
    expect(within(section("Cuándo no elegirla")).getByText("Sitios con mucha transferencia.")).toBeTruthy();
    expect(within(section("Cómo se sube una app")).getByText("step")).toBeTruthy();
    expect(within(section("Fortalezas")).getByText("Deploys desde Git")).toBeTruthy();

    const source = screen.getByRole("link", { name: /Ver precios oficiales/ });
    expect(source.getAttribute("href")).toBe("https://example.com/render");
    expect(source.getAttribute("target")).toBe("_blank");
    expect(screen.getByText(/Revisado el 1 dic 2026/)).toBeTruthy();
  });

  it("compares the platform with the others and highlights its row", async () => {
    mockPlatformApi(() => new Response(JSON.stringify({ data: PLATFORM }), { status: 200 }));
    renderDetail("render");

    const table = await screen.findByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(SAMPLE_PLATFORMS.length + 1);
    expect(table.querySelector("tr[aria-current]")?.textContent).toMatch(/^Render/);
  });

  it("shows the not-found page for an unknown platform", async () => {
    mockPlatformApi(render404);
    renderDetail("unknown");

    expect(await screen.findByRole("heading", { level: 1, name: "Plataforma no encontrada." })).toBeTruthy();
    expect(screen.getByText('No existe una plataforma con el identificador "unknown".')).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ver todas las plataformas" }).getAttribute("href")).toBe("/");
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
  });

  it("offers a retry when the API fails and loads the platform after it", async () => {
    let fail = true;
    mockPlatformApi(() =>
      fail
        ? new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 })
        : new Response(JSON.stringify({ data: PLATFORM }), { status: 200 })
    );
    renderDetail("render");

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch("No se pudo mostrar la plataforma.");
    fail = false;
    await userEvent.click(within(alert).getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Render" })).toBeTruthy();
  });

  it("renders host landing mode without back link and shows comparison table at the end", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/api/platforms/render")) {
        return new Response(JSON.stringify({ data: PLATFORM }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: SAMPLE_PLATFORMS }), { status: 200 });
    });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<PlatformDetailPage slug="render" isHostLanding />} />
        </Routes>
      </MemoryRouter>
    );

    const heading = await screen.findByRole("heading", { level: 1, name: "Render" });
    expect(heading.className).toContain("detail-title-host");
    expect(screen.queryByRole("link", { name: /Volver a plataformas/ })).toBeNull();

    const table = await screen.findByRole("table", { name: "Comparativa de plataformas de despliegue" });
    const renderRow = within(table).getByRole("rowheader", { name: "Render" }).closest("tr")!;
    expect(renderRow.getAttribute("aria-current")).toBe("true");
  });

  it("keeps showing the platform detail if fetching the comparison list fails", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/api/platforms/render")) {
        return new Response(JSON.stringify({ data: PLATFORM }), { status: 200 });
      }
      return new Response(JSON.stringify({ error: "Error" }), { status: 500 });
    });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<PlatformDetailPage slug="render" isHostLanding />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByRole("heading", { level: 1, name: "Render" })).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });
});

describe("usageText", () => {
  // Intl puts a non-breaking space before "US$"; compare with normal spaces.
  const text = (...args: Parameters<typeof usageText>) => usageText(...args).replace(/\u00a0/g, " ");

  it("shows the included amount and the extra price when there is one", () => {
    expect(text(5, "GB", 0.15)).toBe("5 GB incluidos, luego 0,15 US$ por GB");
    expect(text(500, "minutos", 0.005)).toBe("500 minutos incluidos, luego 0,005 US$ por minuto");
    expect(text(100, "GB", null)).toBe("100 GB incluidos");
  });

  it("does not show a zero amount or a zero price", () => {
    expect(text(0, "minutos", 0.007)).toBe("0,007 US$ por minuto");
    expect(text(1000, "GB", 0)).toBe("1000 GB incluidos, sin cargo adicional");
    expect(text(0, "minutos", 0)).toBe("Sin cargo");
    expect(text(0, "minutos", null)).toBe("No se publica");
  });
});
