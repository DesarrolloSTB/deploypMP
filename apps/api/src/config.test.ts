import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "./config.js";

describe("loadConfig", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses default values when env vars are omitted", () => {
    const config = loadConfig({});

    expect(config).toEqual({
      NODE_ENV: "development",
      APP_ENV: "local",
      PORT: 3000,
      HOST: "0.0.0.0",
      CORS_ORIGIN: "http://localhost:5173",
      SERVE_STATIC: false
    });
  });

  it("exits with code 1 when PORT is invalid", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, "exit").mockImplementation((() => {
      throw new Error("process.exit");
    }) as never);

    expect(() => loadConfig({ PORT: "99999" })).toThrow("process.exit");
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(errorSpy).toHaveBeenCalled();
  });
});
