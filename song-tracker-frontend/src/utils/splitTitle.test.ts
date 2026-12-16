import { describe, expect, it } from "vitest";
import { splitTitle } from "./splitTitle";

describe("splitTitle", () => {
  it("splits the extra detail from the song name", () => {
    expect(splitTitle("The Boxer - 2011 Remaster")).toEqual({
      name: "The Boxer",
      detail: "2011 Remaster",
    });
  });

  it("splits only at the first dash, so the detail keeps its own", () => {
    expect(
      splitTitle(
        "Draw You Out - From The Hunger Games: Sunrise on the Reaping - The Album",
      ),
    ).toEqual({
      name: "Draw You Out",
      detail: "From The Hunger Games: Sunrise on the Reaping - The Album",
    });
  });

  it.each(["Wish You Were Here", "Twenty-One", " - Untitled"])(
    "leaves %j whole",
    (title) => {
      expect(splitTitle(title)).toEqual({ name: title, detail: null });
    },
  );
});
