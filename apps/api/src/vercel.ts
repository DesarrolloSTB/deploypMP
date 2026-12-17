import type { IncomingMessage, ServerResponse } from "node:http";
import type { FastifyInstance } from "fastify";
import { buildApp } from "./app.js";

let appPromise: Promise<FastifyInstance> | undefined;

/** Builds the app once and reuses it while the Vercel Function stays warm. */
function getApp(): Promise<FastifyInstance> {
  appPromise ??= buildApp().then(async (app) => {
    await app.ready();
    return app;
  });
  return appPromise;
}

/**
 * Vercel Function entry point (DEP-102). Vercel passes a plain Node request and
 * response, so they are handed to the Fastify server, which runs the same routes
 * as the local server: /health and /api/*.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const app = await getApp();
  app.server.emit("request", req, res);
}
