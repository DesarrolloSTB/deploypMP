// Same contract as apps/api. Supabase runs Deno, so Fastify cannot run here.
import { ZodError } from "zod";
import {
  CostInputSchema,
  estimateCost,
  EstimateInputSchema,
  estimateMonthlyCost,
  filterPlatforms,
  PLATFORMS,
  PlatformFiltersSchema
} from "../../../packages/core-data/dist/index.js";

const VERSION = "1.0.0";
const allowedOrigins = (Deno.env.get("CORS_ORIGIN") ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

const ok = (data: unknown) => Response.json({ data });
const fail = (statusCode: number, error: string) =>
  Response.json({ error, statusCode }, { status: statusCode });

const findPlatform = (slug: string) => PLATFORMS.find((platform) => platform.slug === slug);

async function route(request: Request): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);
  const endpoint = `${request.method} ${pathname}`;

  switch (endpoint) {
    case "GET /api/health":
      return Response.json({
        status: "ok",
        env: Deno.env.get("APP_ENV") ?? "local",
        version: VERSION
      });
    case "GET /api/platforms":
      return ok(filterPlatforms(PlatformFiltersSchema.parse(Object.fromEntries(searchParams))));
    case "POST /api/estimate": {
      const input = CostInputSchema.parse(await request.json());
      const platform = findPlatform(input.platformId);
      return platform ? ok(estimateCost(platform, input)) : fail(404, "Plataforma no encontrada.");
    }
    case "POST /api/estimate/compare":
      return ok(estimateMonthlyCost(EstimateInputSchema.parse(await request.json())));
  }

  const slug = /^GET \/api\/platforms\/([^/]+)$/.exec(endpoint)?.[1];
  if (!slug) return fail(404, "Ruta no encontrada.");

  const platform = findPlatform(slug);
  return platform ? ok(platform) : fail(404, "Plataforma no encontrada.");
}

function toErrorResponse(error: unknown): Response {
  if (error instanceof ZodError) {
    const message = error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    return fail(400, message.join("; "));
  }
  if (error instanceof SyntaxError) return fail(400, "El cuerpo no es un JSON válido.");

  console.error(error);
  return fail(500, "Error interno del servidor.");
}

Deno.serve(async (request) => {
  const response =
    request.method === "OPTIONS"
      ? new Response(null, { status: 204 })
      : await route(request).catch(toErrorResponse);

  const origin = request.headers.get("origin");
  response.headers.set("vary", "Origin");
  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set("access-control-allow-origin", origin);
    response.headers.set("access-control-allow-methods", "GET, POST");
    response.headers.set("access-control-allow-headers", "content-type");
  }
  return response;
});
