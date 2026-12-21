import { PLATFORMS } from "@deploypmp/core-data";
import { describe, expect, it } from "vitest";
import { deploymentName, findHost } from "./host";

describe("findHost", () => {
  it.each([
    ["deploypmp-supabase-qa.netlify.app", "supabase"],
    ["qa--deploypmp.netlify.app", "netlify"],
    ["deploypmp-web-qa.vercel.app", "vercel"],
    ["deploypmp-web-qa.onrender.com", "render"],
    ["web-qa-df28c5b0.up.railway.app", "railway"],
    ["deploypmp-qa-c7bd98459317.herokuapp.com", "heroku"],
    ["deploypmp-qa-vneyd.ondigitalocean.app", "digitalocean-app-platform"],
    ["deploypmp.amplify.app", "aws-amplify"],
    ["deploypmp-env.eba-123456.us-east-1.elasticbeanstalk.com", "aws-elastic-beanstalk"]
  ])("%s is %s, a platform of the catalog", (hostname, slug) => {
    expect(findHost(hostname)?.slug).toBe(slug);
    expect(PLATFORMS.some((platform) => platform.slug === slug)).toBe(true);
  });

  it("returns undefined in local", () => {
    expect(findHost("localhost")).toBeUndefined();
  });
});

describe("deploymentName", () => {
  it("prefers VITE_HOST_PLATFORM, then the domain", () => {
    expect(deploymentName("deploypmp.amplify.app", "vercel")).toBe("Vercel");
    expect(deploymentName("deploypmp-web-qa.onrender.com", null)).toBe("Render");
    expect(deploymentName("localhost", null)).toBeUndefined();
  });
});
