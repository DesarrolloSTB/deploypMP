import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { SortState } from "../lib/sort";
import { SAMPLE_PLATFORMS } from "../test/platforms";
import { ComparisonTable, EMPTY_TABLE_MESSAGE } from "./ComparisonTable";

/** Renders the table with real sort state, like HomePage does. */
function SortableTable() {
  const [sort, setSort] = useState<SortState | undefined>();
  return <ComparisonTable platforms={SAMPLE_PLATFORMS} sort={sort} onSortChange={setSort} />;
}

function renderTable(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

const rowNames = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("rowheader")[0].textContent);

describe("ComparisonTable", () => {
  it("renders a semantic table with the DEP-17 columns", () => {
    renderTable(<ComparisonTable platforms={SAMPLE_PLATFORMS} />);

    const table = screen.getByRole("table", { name: "Comparativa de plataformas de despliegue" });
    const headers = within(table).getAllByRole("columnheader").map((th) => th.textContent);
    expect(headers).toEqual([
      "Plataforma",
      "Categoría",
      "Frontend",
      "Backend",
      "Base de datos",
      "Almacenamiento",
      "Docker",
      "Serverless",
      "Plan gratis",
      "Precio base*"
    ]);
    expect(within(table).getAllByRole("row")).toHaveLength(SAMPLE_PLATFORMS.length + 1);
  });

  it("links each platform name to its detail page and shows the category badge", () => {
    renderTable(<ComparisonTable platforms={SAMPLE_PLATFORMS} />);

    expect(screen.getByRole("link", { name: "Vercel" }).getAttribute("href")).toBe("/platforms/vercel");
    const renderRow = screen.getByRole("rowheader", { name: "Render" }).closest("tr")!;
    expect(within(renderRow).getByText("PaaS")).toBeTruthy();
    expect(within(renderRow).getByText("7 US$ / mes", { exact: false })).toBeTruthy();
  });

  it("shows the empty message when there are no platforms", () => {
    renderTable(<ComparisonTable platforms={[]} />);

    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.getByText(EMPTY_TABLE_MESSAGE)).toBeTruthy();
  });

  it("sorts by name in both directions and updates aria-sort", async () => {
    const user = userEvent.setup();
    renderTable(<SortableTable />);
    const nameHeader = () => screen.getByRole("columnheader", { name: /Plataforma/ });

    expect(nameHeader().getAttribute("aria-sort")).toBe("none");

    await user.click(screen.getByRole("button", { name: /Plataforma/ }));
    expect(rowNames()).toEqual(["Railway", "Render", "Supabase", "Vercel"]);
    expect(nameHeader().getAttribute("aria-sort")).toBe("ascending");

    await user.click(screen.getByRole("button", { name: /Plataforma/ }));
    expect(rowNames()).toEqual(["Vercel", "Supabase", "Render", "Railway"]);
    expect(nameHeader().getAttribute("aria-sort")).toBe("descending");
  });

  it("sorts by base price in both directions", async () => {
    const user = userEvent.setup();
    renderTable(<SortableTable />);
    const priceButton = () => screen.getByRole("button", { name: /Precio base/ });

    await user.click(priceButton());
    expect(rowNames()).toEqual(["Railway", "Render", "Vercel", "Supabase"]);
    expect(screen.getByRole("columnheader", { name: /Precio base/ }).getAttribute("aria-sort")).toBe("ascending");
    expect(screen.getByRole("columnheader", { name: /Plataforma/ }).getAttribute("aria-sort")).toBe("none");

    await user.click(priceButton());
    expect(rowNames()).toEqual(["Supabase", "Vercel", "Render", "Railway"]);
  });

  it("sorts with the keyboard", async () => {
    const user = userEvent.setup();
    renderTable(<SortableTable />);

    screen.getByRole("button", { name: /Precio base/ }).focus();
    await user.keyboard("{Enter}");
    expect(rowNames()[0]).toBe("Railway");
  });

  it("highlights the matching platform row when highlight is provided", () => {
    renderTable(<ComparisonTable platforms={SAMPLE_PLATFORMS} highlight="render" />);

    const renderRow = screen.getByRole("rowheader", { name: "Render" }).closest("tr")!;
    const vercelRow = screen.getByRole("rowheader", { name: "Vercel" }).closest("tr")!;
    expect(renderRow.className).toContain("comparison-row-highlight");
    expect(renderRow.getAttribute("aria-current")).toBe("true");
    expect(vercelRow.className).not.toContain("comparison-row-highlight");
    expect(vercelRow.getAttribute("aria-current")).toBeNull();
  });
});
