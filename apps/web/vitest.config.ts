import baseConfig from "@deploypmp/config/vitest";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      // Component tests render React in a simulated browser (DEP-72).
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"]
    }
  })
);
