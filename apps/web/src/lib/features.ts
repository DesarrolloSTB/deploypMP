import type { Platform } from "@deploypmp/core-data";

/** Labels of the feature flags, in the order they are shown. */
export const FEATURE_LABELS: [keyof Platform["features"], string][] = [
  ["frontend", "Frontend"],
  ["backend", "Backend"],
  ["database", "Base de datos"],
  ["storage", "Almacenamiento"],
  ["docker", "Docker"],
  ["serverless", "Serverless"],
  ["freeTier", "Plan gratis"]
];
