import awsLambdaFastify from "@fastify/aws-lambda";
import { buildApp } from "api/app";

const app = await buildApp();

export const handler = awsLambdaFastify(app);
