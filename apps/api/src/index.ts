import cors from "@fastify/cors";
import Fastify from "fastify";
import "dotenv/config";
import { estimateMonthlyCost, PLATFORMS } from "@deploypmp/core-data";
import type { EstimateInput } from "@deploypmp/core-data";

const app = Fastify({ logger: true });
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

await app.register(cors, { origin: allowedOrigins });

app.get("/health", async () => ({
  status: "ok",
  service: "deploymp-api"
}));

app.get("/api/platforms", async () => ({ data: PLATFORMS }));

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

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? "0.0.0.0";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new RangeError("PORT debe ser un puerto válido entre 1 y 65535.");
}

try {
  await app.listen({ host, port });
} catch (error) {
  app.log.error(error, "No se pudo iniciar la API.");
  process.exitCode = 1;
}
