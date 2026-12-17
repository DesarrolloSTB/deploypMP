import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { estimateBodies, jsonResponse, mockEstimatorApi } from "../test/estimates";
import { EstimatePage } from "./EstimatePage";

async function renderEstimate() {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/estimate"]}>
      <EstimatePage />
    </MemoryRouter>
  );
  // The form appears once GET /api/platforms answered.
  await screen.findByLabelText("Plataforma");
  return user;
}

const panel = () => screen.getByRole("heading", { level: 2 }).closest(".estimate-panel") as HTMLElement;

describe("EstimatePage", () => {
  it("shows a labelled input for every field", async () => {
    mockEstimatorApi();
    await renderEstimate();
    expect(screen.getByLabelText("Plataforma")).toHaveProperty("tagName", "SELECT");
    expect(screen.getByLabelText("Instancias")).toHaveProperty("type", "number");
    expect(screen.getByLabelText("Ancho de banda (GB / mes)")).toHaveProperty("type", "number");
    expect(screen.getByLabelText("Minutos de build / mes")).toHaveProperty("type", "number");
    expect(screen.getByRole("group", { name: "Entornos" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Una plataforma" })).toHaveProperty("checked", true);
  });

  it("shows inline errors and sends nothing when the form is not valid", async () => {
    const fetchMock = mockEstimatorApi();
    const user = await renderEstimate();
    await user.clear(screen.getByLabelText("Instancias"));
    await user.type(screen.getByLabelText("Instancias"), "25");
    await user.click(screen.getByRole("button", { name: "Calcular estimación" }));

    const select = screen.getByLabelText("Plataforma");
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Elige una plataforma.").id).toBe(select.getAttribute("aria-describedby"));
    expect(screen.getByText("Debe estar entre 1 y 20.")).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(select));
    expect(estimateBodies(fetchMock)).toHaveLength(0);
  });

  it("submits POST /api/estimate and shows the total with the breakdown per environment", async () => {
    const fetchMock = mockEstimatorApi();
    const user = await renderEstimate();
    await user.selectOptions(screen.getByLabelText("Plataforma"), "render");
    await user.clear(screen.getByLabelText("Instancias"));
    await user.type(screen.getByLabelText("Instancias"), "2");
    await user.click(screen.getByRole("button", { name: "Calcular estimación" }));

    await screen.findByRole("heading", { name: "Render" });
    expect(estimateBodies(fetchMock)).toEqual([
      { platformId: "render", instances: 2, bandwidthGb: 100, buildMinutes: 300, environments: ["qa", "prod"] }
    ]);
    // Render costs 7: each environment is 7 x 2 / 10 + 1.5 = 2.90, total 5.80.
    expect(within(panel()).getByText("Total mensual").nextElementSibling?.textContent).toMatch(/5,80/);
    const rows = within(panel()).getAllByRole("row").slice(1);
    expect(rows.map((row) => within(row).getByRole("rowheader").textContent)).toEqual(["QA", "PROD"]);
    expect(rows[0].textContent).toMatch(/2,90/);
  });

  it("shows an API 400 next to the field it belongs to", async () => {
    mockEstimatorApi(() =>
      jsonResponse({ error: "instances: Number must be less than or equal to 20", statusCode: 400 }, 400)
    );
    const user = await renderEstimate();
    await user.selectOptions(screen.getByLabelText("Plataforma"), "render");
    await user.click(screen.getByRole("button", { name: "Calcular estimación" }));

    const error = await screen.findByText("La API rechazó este valor: Number must be less than or equal to 20");
    expect(screen.getByLabelText("Instancias").getAttribute("aria-describedby")).toBe(error.id);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows the error state with a retry when the API fails", async () => {
    let fail = true;
    mockEstimatorApi(() => (fail ? jsonResponse({ error: "Internal Server Error" }, 500) : undefined));
    const user = await renderEstimate();
    await user.selectOptions(screen.getByLabelText("Plataforma"), "railway");
    await user.click(screen.getByRole("button", { name: "Calcular estimación" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch("No se pudo calcular la estimación.");
    fail = false;
    await user.click(within(alert).getByRole("button", { name: "Reintentar" }));
    await screen.findByRole("heading", { name: "Railway" });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("compares the selected platforms, cheapest first", async () => {
    const fetchMock = mockEstimatorApi();
    const user = await renderEstimate();
    await user.click(screen.getByRole("radio", { name: "Comparar plataformas" }));
    expect(screen.queryByLabelText("Plataforma")).toBeNull();

    await user.click(screen.getByRole("checkbox", { name: "Vercel" }));
    await user.click(screen.getByRole("button", { name: "Comparar costos" }));
    expect(screen.getByText("Elige al menos 2 plataformas.")).toBeTruthy();
    expect(estimateBodies(fetchMock)).toHaveLength(0);

    await user.click(screen.getByRole("checkbox", { name: "Render" }));
    await user.click(screen.getByRole("checkbox", { name: "Railway" }));
    expect(screen.getByText(/3 de 8 seleccionadas/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Comparar costos" }));

    await screen.findByRole("heading", { name: "Comparativa de 3 plataformas" });
    expect(estimateBodies(fetchMock).map((body) => body.platformId).sort()).toEqual(["railway", "render", "vercel"]);
    const items = within(screen.getByRole("list", { name: /más barata a la más cara/ })).getAllByRole("listitem");
    expect(items.map((item) => within(item).getByRole("link").textContent)).toEqual(["Railway", "Render", "Vercel"]);
    expect(within(items[0]).getByText("Más barata")).toBeTruthy();
    expect(within(items[0]).getByRole("link").getAttribute("href")).toBe("/platforms/railway");
  });
});
