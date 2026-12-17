import type { CostInput, Environment } from "@deploypmp/core-data";

/** "single": one platform with its breakdown. "compare": several platforms ranked by total (DEP-74). */
export type EstimateMode = "single" | "compare";

/** Values of the estimator form. Number inputs are kept as text, as the browser gives them. */
export interface EstimateFormValues {
  mode: EstimateMode;
  platformId: string;
  platformIds: string[];
  instances: string;
  bandwidthGb: string;
  buildMinutes: string;
  environments: Environment[];
}

export type EstimateField = keyof EstimateFormValues;
export type EstimateFormErrors = Partial<Record<EstimateField, string>>;

/** Same bounds as CostInputSchema in @deploypmp/core-data. */
export const LIMITS = {
  instances: { min: 1, max: 20 },
  bandwidthGb: { min: 0, max: 100000 },
  buildMinutes: { min: 0, max: 100000 }
} as const;

/** Compare mode needs at least 2 platforms and allows up to 8. */
export const COMPARE_LIMITS = { min: 2, max: 8 } as const;

export const MODE_LABELS: Record<EstimateMode, string> = {
  single: "Una plataforma",
  compare: "Comparar plataformas"
};

export const ENVIRONMENT_LABELS: Record<Environment, string> = {
  qa: "QA",
  prod: "PROD"
};

export const INITIAL_VALUES: EstimateFormValues = {
  mode: "single",
  platformId: "",
  platformIds: [],
  instances: "1",
  bandwidthGb: "100",
  buildMinutes: "300",
  environments: ["qa", "prod"]
};

function numberError(
  raw: string,
  { min, max }: { min: number; max: number },
  integer: boolean
): string | undefined {
  if (raw.trim() === "") return "Este campo es obligatorio.";
  const value = Number(raw);
  if (!Number.isFinite(value)) return "Escribe un número.";
  if (integer && !Number.isInteger(value)) return "Escribe un número entero.";
  if (value < min || value > max) return `Debe estar entre ${min} y ${max}.`;
  return undefined;
}

/** Client-side validation. Returns an empty object when the form is valid. */
export function validateEstimate(values: EstimateFormValues): EstimateFormErrors {
  const errors: EstimateFormErrors = {};
  if (values.mode === "single" && !values.platformId) errors.platformId = "Elige una plataforma.";
  if (values.mode === "compare") {
    const count = values.platformIds.length;
    if (count < COMPARE_LIMITS.min) errors.platformIds = `Elige al menos ${COMPARE_LIMITS.min} plataformas.`;
    if (count > COMPARE_LIMITS.max) errors.platformIds = `Puedes comparar hasta ${COMPARE_LIMITS.max} plataformas.`;
  }
  const instances = numberError(values.instances, LIMITS.instances, true);
  if (instances) errors.instances = instances;
  const bandwidth = numberError(values.bandwidthGb, LIMITS.bandwidthGb, false);
  if (bandwidth) errors.bandwidthGb = bandwidth;
  const build = numberError(values.buildMinutes, LIMITS.buildMinutes, false);
  if (build) errors.buildMinutes = build;
  if (values.environments.length === 0) errors.environments = "Elige al menos un entorno.";
  return errors;
}

/** Body for POST /api/estimate. Call only after validateEstimate returned no errors. */
export function toCostInput(values: EstimateFormValues, platformId = values.platformId): CostInput {
  return {
    platformId,
    instances: Number(values.instances),
    bandwidthGb: Number(values.bandwidthGb),
    buildMinutes: Number(values.buildMinutes),
    environments: values.environments
  };
}

/** One body per platform: one in single mode, one per selected platform in compare mode. */
export function toCostInputs(values: EstimateFormValues): CostInput[] {
  const ids = values.mode === "compare" ? values.platformIds : [values.platformId];
  return ids.map((id) => toCostInput(values, id));
}

const FIELDS: EstimateField[] = ["platformId", "instances", "bandwidthGb", "buildMinutes", "environments"];

/**
 * The API answers a 400 with "field: message; field: message".
 * This maps each part to its form field so the error can be shown next to it.
 */
export function apiFieldErrors(message: string, mode: EstimateMode = "single"): EstimateFormErrors {
  const errors: EstimateFormErrors = {};
  for (const part of message.split(";")) {
    const match = /^\s*([A-Za-z]+)[^:]*:\s*(.+)$/.exec(part);
    if (!match) continue;
    let field = match[1] as EstimateField;
    if (field === "platformId" && mode === "compare") field = "platformIds";
    if ((FIELDS.includes(field) || field === "platformIds") && !errors[field]) {
      errors[field] = `La API rechazó este valor: ${match[2].trim()}`;
    }
  }
  return errors;
}
