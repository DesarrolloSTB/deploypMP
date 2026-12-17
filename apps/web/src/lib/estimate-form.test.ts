import { describe, expect, it } from "vitest";
import {
  INITIAL_VALUES,
  apiFieldErrors,
  toCostInputs,
  validateEstimate,
  type EstimateFormValues
} from "./estimate-form";

const valid: EstimateFormValues = { ...INITIAL_VALUES, platformId: "render" };

describe("validateEstimate", () => {
  it("accepts a complete single-platform form", () => {
    expect(validateEstimate(valid)).toEqual({});
  });

  it("asks for a platform, required numbers and at least one environment", () => {
    const errors = validateEstimate({
      ...INITIAL_VALUES,
      instances: "",
      bandwidthGb: "abc",
      environments: []
    });
    expect(errors).toEqual({
      platformId: "Elige una plataforma.",
      instances: "Este campo es obligatorio.",
      bandwidthGb: "Escribe un número.",
      environments: "Elige al menos un entorno."
    });
  });

  it("checks the same bounds as the API", () => {
    expect(validateEstimate({ ...valid, instances: "0" }).instances).toBe("Debe estar entre 1 y 20.");
    expect(validateEstimate({ ...valid, instances: "21" }).instances).toBe("Debe estar entre 1 y 20.");
    expect(validateEstimate({ ...valid, instances: "1.5" }).instances).toBe("Escribe un número entero.");
    expect(validateEstimate({ ...valid, buildMinutes: "-1" }).buildMinutes).toBe("Debe estar entre 0 y 100000.");
    expect(validateEstimate({ ...valid, bandwidthGb: "0", buildMinutes: "100000" })).toEqual({});
  });

  it("needs 2 to 8 platforms in compare mode and ignores the single select", () => {
    const compare = { ...INITIAL_VALUES, mode: "compare" as const };
    expect(validateEstimate({ ...compare, platformIds: ["render"] })).toEqual({
      platformIds: "Elige al menos 2 plataformas."
    });
    const nine = Array.from({ length: 9 }, (_, i) => `p${i}`);
    expect(validateEstimate({ ...compare, platformIds: nine }).platformIds).toBe(
      "Puedes comparar hasta 8 plataformas."
    );
    expect(validateEstimate({ ...compare, platformIds: ["render", "railway"] })).toEqual({});
  });
});

describe("toCostInputs", () => {
  it("builds one numeric body in single mode", () => {
    expect(toCostInputs({ ...valid, instances: "2", bandwidthGb: "250" })).toEqual([
      { platformId: "render", instances: 2, bandwidthGb: 250, buildMinutes: 300, environments: ["qa", "prod"] }
    ]);
  });

  it("builds one body per platform in compare mode", () => {
    const inputs = toCostInputs({ ...valid, mode: "compare", platformIds: ["render", "railway", "vercel"] });
    expect(inputs.map((input) => input.platformId)).toEqual(["render", "railway", "vercel"]);
    expect(new Set(inputs.map((input) => input.instances))).toEqual(new Set([1]));
  });
});

describe("apiFieldErrors", () => {
  it("maps each part of a 400 message to its field", () => {
    expect(apiFieldErrors("instances: Number must be less than or equal to 20; environments: Required")).toEqual({
      instances: "La API rechazó este valor: Number must be less than or equal to 20",
      environments: "La API rechazó este valor: Required"
    });
  });

  it("maps platformId to the checkboxes in compare mode and ignores unknown fields", () => {
    expect(apiFieldErrors("platformId: Unknown platform", "compare")).toEqual({
      platformIds: "La API rechazó este valor: Unknown platform"
    });
    expect(apiFieldErrors("other: nope; not a field message")).toEqual({});
  });
});
