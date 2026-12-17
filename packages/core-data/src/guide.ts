import type { PlatformCategory } from "./types.js";

/** The 3 questions of the decision guide (DEP-77). */
export type GuideQuestionId = "staticOnly" | "managedDb" | "docker";

export type GuideAnswers = Record<GuideQuestionId, boolean>;

export interface GuideQuestion {
  id: GuideQuestionId;
  question: string;
  hint: string;
}

/** Deployment model the guide recommends. */
export type GuideRecommendationId = "jamstack" | "baas" | "paas";

export interface GuideRecommendation {
  id: GuideRecommendationId;
  label: string;
  /** Catalog category to filter the table with. */
  category: PlatformCategory;
  /** Other categories that also fit, shown as an alternative. */
  alsoFits: PlatformCategory[];
  summary: string;
}

export const GUIDE_QUESTIONS: GuideQuestion[] = [
  {
    id: "staticOnly",
    question: "¿Tu app es solo un frontend estático (SPA)?",
    hint: "Responde no si tienes un servidor o una API propia que deba estar siempre encendida."
  },
  {
    id: "managedDb",
    question: "¿Necesitas una base de datos gestionada?",
    hint: "Por ejemplo PostgreSQL con copias de seguridad, sin administrar el servidor."
  },
  {
    id: "docker",
    question: "¿Necesitas desplegar tu propia imagen Docker?",
    hint: "Responde sí si tu app ya tiene un Dockerfile o depende de librerías del sistema."
  }
];

export const GUIDE_RECOMMENDATIONS: Record<GuideRecommendationId, GuideRecommendation> = {
  jamstack: {
    id: "jamstack",
    label: "Jamstack",
    category: "Frontend",
    alsoFits: ["Cloud"],
    summary:
      "Publica el frontend estático en una CDN con previews por cada cambio. Si más adelante necesitas lógica de servidor, usa funciones serverless."
  },
  baas: {
    id: "baas",
    label: "BaaS",
    category: "Backend as a Service",
    alsoFits: ["Cloud"],
    summary:
      "Usa un backend como servicio para la base de datos, la autenticación y el almacenamiento, y publica el frontend estático en una plataforma Jamstack."
  },
  paas: {
    id: "paas",
    label: "PaaS",
    category: "PaaS",
    alsoFits: [],
    summary:
      "Despliega tu servidor o tu imagen Docker en una PaaS: la plataforma gestiona el build, el proceso y, si la necesitas, la base de datos."
  }
};

/**
 * Maps the 3 answers to a deployment model:
 * - Own Docker image, or a server that is not only a static SPA: PaaS.
 * - Static SPA that needs a managed database: BaaS.
 * - Static SPA without a database: Jamstack.
 */
export function recommendCategory(answers: GuideAnswers): GuideRecommendation {
  if (answers.docker || !answers.staticOnly) return GUIDE_RECOMMENDATIONS.paas;
  if (answers.managedDb) return GUIDE_RECOMMENDATIONS.baas;
  return GUIDE_RECOMMENDATIONS.jamstack;
}
