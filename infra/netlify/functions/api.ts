import awsLambdaFastify from "@fastify/aws-lambda";
import { buildApp } from "../../../apps/api/src/app.js";

// Built once and reused while the function is warm.
const proxy = buildApp().then((app) => awsLambdaFastify(app));

export const handler = async (event: unknown, context: never) => (await proxy)(event, context);
