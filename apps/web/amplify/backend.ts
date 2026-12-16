import { defineBackend } from "@aws-amplify/backend";
import { FunctionUrlAuthType, HttpMethod } from "aws-cdk-lib/aws-lambda";
import { api } from "./functions/api/resource.js";

const backend = defineBackend({
  api
});

const functionUrl = backend.api.resources.lambda.addFunctionUrl({
  authType: FunctionUrlAuthType.NONE,
  cors: {
    allowedOrigins: ["*"],
    allowedMethods: [HttpMethod.ALL],
    allowedHeaders: ["*"]
  }
});

backend.addOutput({
  custom: {
    apiUrl: functionUrl.url
  }
});
