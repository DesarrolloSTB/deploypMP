import { describe, expect, it } from "vitest";
import { GUIDE_QUESTIONS, GUIDE_RECOMMENDATIONS } from "./guide.js";
import { PLATFORMS } from "./platforms.js";

/**
 * Content review of the catalog copy (DEP-49 style rules, checked in DEP-78).
 * See docs/content/copy-guide.md.
 */
// Case-sensitive on purpose: "todo" is a normal Spanish word.
const PLACEHOLDER = /[Ll]orem|[Ii]psum|TODO|TBD|XXX|[Pp]laceholder/;

const LENGTH = {
  tagline: [30, 70],
  whatIs: [80, 120],
  howItWorks: [80, 130],
  philosophy: [90, 160],
  bestFor: [50, 120],
  notFor: [50, 120]
} as const;

type CopyField = keyof typeof LENGTH;

describe.each(PLATFORMS)("$name copy", (platform) => {
  it.each(Object.keys(LENGTH) as CopyField[])(
    "%s is one clear sentence within the length limits",
    (field) => {
      const text = platform[field];
      const [min, max] = LENGTH[field];
      expect(text).toBe(text.trim());
      expect(text).toMatch(/^[A-ZÁÉÍÓÚÑ¿]/);
      expect(text.endsWith(".")).toBe(true);
      expect(text.length).toBeGreaterThanOrEqual(min);
      expect(text.length).toBeLessThanOrEqual(max);
      expect(text).not.toMatch(PLACEHOLDER);
    }
  );

  it("rules and steps are full sentences and lists have no placeholders", () => {
    for (const text of [...platform.deploySteps, ...platform.rules]) {
      expect(text.endsWith(".")).toBe(true);
      expect(text).not.toMatch(PLACEHOLDER);
    }
    for (const item of [...platform.strengths, ...platform.tradeoffs]) {
      expect(item).toMatch(/^[A-ZÁÉÍÓÚÑ]/);
      expect(item.endsWith(".")).toBe(false);
      expect(item).not.toMatch(PLACEHOLDER);
    }
  });

  it("copy agrees with the feature flags", () => {
    if (/imagen Docker|contenedor propio/i.test(platform.notFor))
      expect(platform.features.docker).toBe(false);
    if (/alojar el frontend/i.test(platform.notFor)) expect(platform.features.frontend).toBe(false);
    if (!platform.features.freeTier)
      expect(platform.notFor).toMatch(/sin presupuesto|gratis|gratuit/i);
  });
});

describe("catalog copy as a whole", () => {
  it("has no repeated taglines or philosophies", () => {
    for (const field of ["tagline", "philosophy"] as const) {
      const values = PLATFORMS.map((platform) => platform[field]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("guide questions and recommendations have no placeholders", () => {
    const texts = [
      ...GUIDE_QUESTIONS.flatMap((question) => [question.question, question.hint]),
      ...Object.values(GUIDE_RECOMMENDATIONS).map((recommendation) => recommendation.summary)
    ];
    for (const text of texts) expect(text).not.toMatch(PLACEHOLDER);
  });
});
