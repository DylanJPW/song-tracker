import { describe, expect, it } from "vitest";
import { needsCapo } from "./capo";

describe("needsCapo", () => {
  it.each([null, 0])("treats a capo of %s as no capo", (capo) => {
    expect(needsCapo(capo)).toBe(false);
  });

  it.each([1, 2, 12])("treats a capo on fret %s as a capo", (capo) => {
    expect(needsCapo(capo)).toBe(true);
  });
});
