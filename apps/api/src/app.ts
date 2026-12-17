import { fileURLToPath } from "node:url";
import cors from "@fastify/cors";
import Fastify from "fastify";
import type { FastifyError } from "fastify";
import {
  CostInputSchema,
  estimateCost,
  EstimateInputSchema,
  estimateMonthlyCost,
  filterPlatforms,
  PLATFORMS,
  PlatformFiltersSchema
} from "@deploypmp/core-data";
import { ZodError } from "zod";
import { loadConfig } from "./config.js";

const VERSION = "1.0.0";
const PLATFORM_NOT_FOUND = { error: "Plataforma no encontrada.", statusCode: 404 };

export async function buildApp(webRoot?: string) {
  const config = loadConfig();
  const app = Fastify({ logger: config.NODE_ENV !== "test" });
  const allowedOrigins = config.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  await app.register(cors, { origin: allowedOrigins });

  if (config.SERVE_STATIC) {
    // Not at the top of the file: Netlify bundles to CommonJS, where import.meta.url is empty.
    const root = webRoot ?? fileURLToPath(new URL("../../web/dist", import.meta.url));
    // Loaded only here: on Vercel it is never needed, and its ESM dependencies make the
    // function crash at start (ERR_REQUIRE_ESM) if it is imported at the top.
    const { default: fastifyStatic } = await import("@fastify/static");
    await app.register(fastifyStatic, { root });
  }

  app.setNotFoundHandler((request, reply) => {
    // The web has its own routes, such as /estimate: React resolves them from index.html.
    if (config.SERVE_STATIC && request.method === "GET" && !request.url.startsWith("/api/")) {
      return reply.sendFile("index.html");
    }

    return reply.code(404).send({ error: "Ruta no encontrada.", statusCode: 404 });
  });

  app.setErrorHandler<FastifyError | ZodError>((error, request, reply) => {
    if (error instanceof ZodError) {
      const message = error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
      return reply.code(400).send({ error: message.join("; "), statusCode: 400 });
    }

    const statusCode = error.statusCode ?? 500;
    if (statusCode < 500) {
      return reply.code(statusCode).send({ error: error.message, statusCode });
    }

    request.log.error(error);
    return reply.code(500).send({ error: "Error interno del servidor.", statusCode: 500 });
  });

  app.get("/health", async () => ({
    status: "ok",
    env: config.APP_ENV,
    version: VERSION
  }));

  app.get("/api/platforms", async (request) => ({
    data: filterPlatforms(PlatformFiltersSchema.parse(request.query))
  }));

  app.get<{ Params: { slug: string } }>("/api/platforms/:slug", async (request, reply) => {
    const platform = PLATFORMS.find((entry) => entry.slug === request.params.slug);

    return platform ? { data: platform } : reply.code(404).send(PLATFORM_NOT_FOUND);
  });

  app.post("/api/estimate", async (request, reply) => {
    const input = CostInputSchema.parse(request.body);
    const platform = PLATFORMS.find((entry) => entry.slug === input.platformId);

    return platform
      ? { data: estimateCost(platform, input) }
      : reply.code(404).send(PLATFORM_NOT_FOUND);
  });

  app.post("/api/estimate/compare", async (request) => ({
    data: estimateMonthlyCost(EstimateInputSchema.parse(request.body))
  }));

  return app;
}
