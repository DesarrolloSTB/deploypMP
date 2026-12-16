import type { CostInput, Environment } from "@deploypmp/core-data";

/** Values of the estimator form. Number inputs are kept as text, as the browser gives them. */
export interface EstimateFormValues {
  platformId: string;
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

export const ENVIRONMENT_LABELS: Record<Environment, string> = {
  qa: "QA",
  prod: "PROD"
};

export const INITIAL_VALUES: EstimateFormValues = {
  platformId: "",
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
  if (!values.platformId) errors.platformId = "Elige una plataforma.";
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
export function toCostInput(values: EstimateFormValues): CostInput {
  return {
    platformId: values.platformId,
    instances: Number(values.instances),
    bandwidthGb: Number(values.bandwidthGb),
    buildMinutes: Number(values.buildMinutes),
    environments: values.environments
  };
}

const FIELDS: EstimateField[] = ["platformId", "instances", "bandwidthGb", "buildMinutes", "environments"];

/**
 * The API answers a 400 with "field: message; field: message".
 * This maps each part to its form field so the error can be shown next to it.
 */
export function apiFieldErrors(message: string): EstimateFormErrors {
  const errors: EstimateFormErrors = {};
  for (const part of message.split(";")) {
    const match = /^\s*([A-Za-z]+)[^:]*:\s*(.+)$/.exec(part);
    if (!match) continue;
    const field = match[1] as EstimateField;
    if (FIELDS.includes(field) && !errors[field]) {
      errors[field] = `La API rechazó este valor: ${match[2].trim()}`;
    }
  }
  return errors;
}
