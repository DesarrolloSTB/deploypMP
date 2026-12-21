import { describe, expect, it } from "vitest";
import { GUIDE_QUESTIONS, GUIDE_RECOMMENDATIONS, recommendCategory } from "./guide.js";
import { PLATFORMS } from "./platforms.js";

const answers = (staticOnly: boolean, managedDb: boolean, docker: boolean) => ({
  staticOnly,
  managedDb,
  docker
});

describe("recommendCategory", () => {
  it.each([
    [true, false, false, "jamstack"],
    [true, true, false, "baas"],
    [true, false, true, "paas"],
    [true, true, true, "paas"],
    [false, false, false, "paas"],
    [false, true, false, "paas"],
    [false, false, true, "paas"],
    [false, true, true, "paas"]
  ])("static %s, database %s, docker %s -> %s", (staticOnly, managedDb, docker, expected) => {
    expect(recommendCategory(answers(staticOnly, managedDb, docker)).id).toBe(expected);
  });
});

describe("guide copy", () => {
  it("has the 3 questions from DEP-19", () => {
    expect(GUIDE_QUESTIONS.map((question) => question.id)).toEqual([
      "staticOnly",
      "managedDb",
      "docker"
    ]);
  });

  it("recommends categories that exist in the catalog", () => {
    for (const recommendation of Object.values(GUIDE_RECOMMENDATIONS)) {
      expect(PLATFORMS.some((platform) => platform.category === recommendation.category)).toBe(
        true
      );
    }
  });
});
