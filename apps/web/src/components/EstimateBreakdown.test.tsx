import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEstimate } from "../test/estimates";
import { EstimateBreakdown } from "./EstimateBreakdown";

const input = { platformId: "vercel", instances: 1, bandwidthGb: 100, buildMinutes: 300, environments: ["qa", "prod"] as const };

describe("EstimateBreakdown", () => {
  it("shows one row per environment with every cost column", () => {
    render(<EstimateBreakdown estimate={makeEstimate({ ...input, environments: ["qa", "prod"] })} />);
    const table = screen.getByRole("table", { name: /Desglose del costo mensual/ });
    const headers = within(table).getAllByRole("columnheader").map((cell) => cell.textContent);
    expect(headers).toEqual(["Entorno", "Instancias", "Ancho de banda", "Build", "Total"]);
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows.map((row) => within(row).getByRole("rowheader").textContent)).toEqual(["QA", "PROD"]);
    expect(screen.queryByText(/Plan base/)).toBeNull();
  });

  it("adds the base plan row and includes it in the total", () => {
    render(<EstimateBreakdown estimate={makeEstimate({ ...input, environments: ["prod"] }, 20)} />);
    // Vercel costs 20: PROD is 20 x 1 / 10 + 1.5 = 3.50; total 23.50 with the plan.
    expect(screen.getByRole("rowheader", { name: "Plan base (una vez al mes)" })).toBeTruthy();
    expect(screen.getByText("Total mensual").nextElementSibling?.textContent).toMatch(/23,50/);
    expect(screen.queryByRole("rowheader", { name: "QA" })).toBeNull();
  });
});
