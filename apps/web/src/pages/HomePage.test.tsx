import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { EMPTY_TABLE_MESSAGE } from "../components/ComparisonTable";
import { SAMPLE_PLATFORMS } from "../test/platforms";
import { HomePage } from "./HomePage";

/** Fake API: answers GET /api/platforms like the real one, filtering by the query string. */
function mockApi() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = new URL(String(input), "http://localhost");
    const category = url.searchParams.get("category");
    const max = url.searchParams.get("maxMonthlyUsd");
    const docker = url.searchParams.get("supportsDocker");
    const data = SAMPLE_PLATFORMS.filter(
      (p) =>
        (!category || p.category === category) &&
        (!max || p.pricing.productionMonthlyUsd <= Number(max)) &&
        (docker !== "true" || p.features.docker)
    );
    return new Response(JSON.stringify({ data }), { status: 200, headers: { "Content-Type": "application/json" } });
  });
}

let currentSearch = "";
function LocationSpy() {
  currentSearch = useLocation().search;
  return null;
}

function renderHome(url = "/") {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <HomePage />
      <LocationSpy />
    </MemoryRouter>
  );
}

const lastApiCall = (fetchMock: ReturnType<typeof mockApi>) =>
  String(fetchMock.mock.calls.at(-1)?.[0]).replace(/^.*\/api/, "/api");

const tableRowNames = () => {
  const table = screen.getByRole("table");
  return within(table)
    .getAllByRole("rowheader")
    .map((cell) => cell.textContent);
};

describe("HomePage filters", () => {
  it("loads all platforms without filters", async () => {
    const fetchMock = mockApi();
    renderHome();

    expect(await screen.findByText("4 plataformas")).toBeTruthy();
    expect(lastApiCall(fetchMock)).toBe("/api/platforms");
  });

  it("reads filters from the URL and sends them to the API", async () => {
    const fetchMock = mockApi();
    renderHome("/?category=PaaS&maxMonthlyUsd=5");

    expect(await screen.findByText("1 plataforma")).toBeTruthy();
    expect(lastApiCall(fetchMock)).toBe("/api/platforms?category=PaaS&maxMonthlyUsd=5");
    expect(tableRowNames()).toEqual(["Railway"]);
  });

  it("updates the URL and the API query when a filter changes", async () => {
    const user = userEvent.setup();
    const fetchMock = mockApi();
    renderHome();
    await screen.findByText("4 plataformas");

    await user.click(screen.getByRole("button", { name: "PaaS" }));
    await screen.findByText("2 plataformas");
    expect(currentSearch).toBe("?category=PaaS");
    expect(lastApiCall(fetchMock)).toBe("/api/platforms?category=PaaS");

    await user.click(screen.getByRole("checkbox", { name: "Solo con Docker" }));
    await waitFor(() => expect(currentSearch).toBe("?category=PaaS&supportsDocker=true"));
    expect(lastApiCall(fetchMock)).toBe("/api/platforms?category=PaaS&supportsDocker=true");
  });

  it("filters by text and shows the empty message", async () => {
    const user = userEvent.setup();
    mockApi();
    renderHome();
    await screen.findByText("4 plataformas");

    await user.type(screen.getByRole("searchbox", { name: "Buscar plataformas" }), "postgresql");
    expect(await screen.findByText("1 plataforma")).toBeTruthy();
    expect(tableRowNames()).toEqual(["Supabase"]);

    await user.clear(screen.getByRole("searchbox", { name: "Buscar plataformas" }));
    await user.type(screen.getByRole("searchbox", { name: "Buscar plataformas" }), "zzzz");
    expect(await screen.findAllByText(EMPTY_TABLE_MESSAGE)).not.toHaveLength(0);
  });

  it("clears the filters but keeps the sort", async () => {
    const user = userEvent.setup();
    mockApi();
    renderHome("/?category=PaaS&sort=price&dir=asc");
    await screen.findByText("2 plataformas");
    expect(tableRowNames()).toEqual(["Railway", "Render"]);

    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    await screen.findByText("4 plataformas");
    expect(currentSearch).toBe("?sort=price&dir=asc");
    expect(tableRowNames()).toEqual(["Railway", "Render", "Vercel", "Supabase"]);
  });
});
