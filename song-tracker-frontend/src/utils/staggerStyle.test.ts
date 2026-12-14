import { describe, expect, it } from "vitest";
import { staggerStyle } from "./staggerStyle";

describe("staggerStyle", () => {
  it("starts the first item straight away", () => {
    expect(staggerStyle(0)).toEqual({ animationDelay: "0ms" });
  });

  it("delays each later item a little more than the one before", () => {
    expect(staggerStyle(1)).toEqual({ animationDelay: "75ms" });
    expect(staggerStyle(2)).toEqual({ animationDelay: "150ms" });
  });
});
