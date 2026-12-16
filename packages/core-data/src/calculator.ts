import { PLATFORMS } from "./platforms.js";
import type { EstimateInput, EstimateResult } from "./types.js";

export function estimateMonthlyCost(input: EstimateInput): EstimateResult {
  if (input.tier !== "hobby" && input.tier !== "production") {
    throw new RangeError("El nivel debe ser hobby o production.");
  }
  if (!Number.isInteger(input.projects) || input.projects < 1 || input.projects > 20) {
    throw new RangeError("La cantidad de proyectos debe estar entre 1 y 20.");
  }
  if (
    !Number.isInteger(input.environments) ||
    input.environments < 1 ||
    input.environments > 3
  ) {
    throw new RangeError("La cantidad de entornos debe estar entre 1 y 3.");
  }

  const estimates = PLATFORMS.map((platform) => {
    const unitMonthlyUsd =
      input.tier === "hobby"
        ? platform.pricing.hobbyMonthlyUsd
        : platform.pricing.productionMonthlyUsd;

    return {
      slug: platform.slug,
      name: platform.name,
      unitMonthlyUsd,
      monthlyUsd: unitMonthlyUsd * input.projects * input.environments
    };
  }).sort((left, right) => left.monthlyUsd - right.monthlyUsd);

  return {
    ...input,
    estimates,
    assumptions: [
      "Se multiplica el precio mensual de entrada por proyecto y entorno.",
      "Son referencias orientativas en USD; no incluyen impuestos, uso excedente ni servicios adicionales.",
      "Los planes y precios cambian. Confirma la cotización en el sitio oficial antes de contratar."
    ]
  };
}
