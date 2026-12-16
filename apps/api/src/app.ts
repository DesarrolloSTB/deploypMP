import cors from "@fastify/cors";
import Fastify from "fastify";
import type { FastifyError } from "fastify";
import {
  estimateMonthlyCost,
  filterPlatforms,
  PLATFORMS,
  PlatformFiltersSchema
} from "@deploypmp/core-data";
import type { EstimateInput } from "@deploypmp/core-data";
import { ZodError } from "zod";
import { loadConfig } from "./config.js";

const VERSION = "1.0.0";

export async function buildApp() {
  const config = loadConfig();
  const app = Fastify({ logger: config.NODE_ENV !== "test" });
  const allowedOrigins = config.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  await app.register(cors, { origin: allowedOrigins });

  app.setNotFoundHandler((_request, reply) =>
    reply.code(404).send({ error: "Ruta no encontrada.", statusCode: 404 })
  );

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

    if (!platform) {
      return reply.code(404).send({
        error: "Plataforma no encontrada.",
        statusCode: 404
      });
    }

    return { data: platform };
  });

  app.post<{ Body: EstimateInput }>(
    "/api/estimate",
    {
      schema: {
        body: {
          type: "object",
          additionalProperties: false,
          required: ["tier", "projects", "environments"],
          properties: {
            tier: { type: "string", enum: ["hobby", "production"] },
            projects: { type: "integer", minimum: 1, maximum: 20 },
            environments: { type: "integer", minimum: 1, maximum: 3 }
          }
        }
      }
    },
    async (request) => ({ data: estimateMonthlyCost(request.body) })
  );

  return app;
}
