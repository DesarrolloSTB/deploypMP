import { describe, expect, it } from "vitest";
import { PLATFORMS } from "./platforms.js";
import { PlatformSchema } from "./schemas.js";

describe("PLATFORMS", () => {
  it("has the 8 providers without repeated slugs", () => {
    expect(PLATFORMS.map((platform) => platform.slug).sort()).toEqual([
      "aws-amplify",
      "digitalocean-app-platform",
      "heroku",
      "netlify",
      "railway",
      "render",
      "supabase",
      "vercel"
    ]);
  });

  it.each(PLATFORMS)("$name matches PlatformSchema", (platform) => {
    expect(() => PlatformSchema.parse(platform)).not.toThrow();
  });
});
