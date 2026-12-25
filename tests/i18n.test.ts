import { describe, expect, it } from "vitest";
import { flatten, messages } from "@/lib/i18n/keys";

describe("i18n message parity", () => {
  const base = flatten(messages.kk).sort();

  it("kk is the default locale and has keys", () => {
    expect(base.length).toBeGreaterThan(50);
  });

  for (const locale of ["en", "ru"] as const) {
    it(`${locale} has exactly the same keys as kk`, () => {
      expect(flatten(messages[locale]).sort()).toEqual(base);
    });
  }

  it("contains Kazakh-specific characters", () => {
    expect(JSON.stringify(messages.kk)).toMatch(/[әғқңөұүһі]/);
  });
});
