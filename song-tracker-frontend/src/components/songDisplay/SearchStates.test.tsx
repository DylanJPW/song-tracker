import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SongListSkeleton } from "./SearchStates";

describe("SongListSkeleton", () => {
  it("renders a row per placeholder", () => {
    const { container } = render(<SongListSkeleton />);

    expect(container.querySelectorAll("li")).toHaveLength(5);
  });

  it("is hidden from assistive technology", () => {
    const { container } = render(<SongListSkeleton />);

    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
