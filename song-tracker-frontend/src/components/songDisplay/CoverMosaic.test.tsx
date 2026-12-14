import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CoverMosaic } from "./CoverMosaic";

const A = "https://test.image/a.jpg";
const B = "https://test.image/b.jpg";
const C = "https://test.image/c.jpg";
const D = "https://test.image/d.jpg";
const E = "https://test.image/e.jpg";

/**
 * The covers have `alt=""`, so they have no "img" role and `getByRole` can't
 * find them. Query the elements directly instead.
 */
function coverSources(container: HTMLElement): (string | null)[] {
  return Array.from(container.querySelectorAll("img"), (img) =>
    img.getAttribute("src"),
  );
}

describe("CoverMosaic", () => {
  it("shows the music-note placeholder when there are no covers", () => {
    const { container } = render(<CoverMosaic imageUrls={[]} />);

    expect(coverSources(container)).toEqual([]);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("treats songs without album art as having no cover", () => {
    const { container } = render(<CoverMosaic imageUrls={[null, null]} />);

    expect(coverSources(container)).toEqual([]);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("shows a single cover on its own", () => {
    const { container } = render(<CoverMosaic imageUrls={[A]} />);

    expect(coverSources(container)).toEqual([A]);
  });

  it("shows just the first cover when there are fewer than four", () => {
    const { container } = render(<CoverMosaic imageUrls={[A, B, C]} />);

    expect(coverSources(container)).toEqual([A]);
  });

  it("counts covers after removing duplicates, since songs from one album share art", () => {
    const { container } = render(<CoverMosaic imageUrls={[A, A, B, B]} />);

    expect(coverSources(container)).toEqual([A]);
  });

  it("shows a 2×2 grid of the first four different covers", () => {
    const { container } = render(<CoverMosaic imageUrls={[A, B, C, D, E]} />);

    expect(coverSources(container)).toEqual([A, B, C, D]);
  });

  it("skips songs without art when filling the grid", () => {
    const { container } = render(
      <CoverMosaic imageUrls={[null, A, B, null, C, D]} />,
    );

    expect(coverSources(container)).toEqual([A, B, C, D]);
  });

  it("is decorative, so screen readers skip it", () => {
    const { container } = render(<CoverMosaic imageUrls={[A, B, C, D]} />);

    expect(screen.queryAllByRole("img")).toHaveLength(0);
    for (const img of container.querySelectorAll("img")) {
      expect(img).toHaveAttribute("alt", "");
    }
  });

  it.each<[string, (string | null)[]]>([
    ["no covers", []],
    ["one cover", [A]],
    ["the grid", [A, B, C, D]],
  ])(
    "adds the caller's classes to %s, so a tile can make it bigger",
    (_case, imageUrls) => {
      const { container } = render(
        <CoverMosaic className="md:w-full" imageUrls={imageUrls} />,
      );

      expect(container.firstElementChild).toHaveClass("size-16", "md:w-full");
    },
  );
});
