import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SongHeader } from "./SongHeader";

function renderSongHeader(title: string) {
  render(
    <SongHeader
      album="Album A"
      artist="Artist A"
      dateAdded={undefined}
      imageUrl={null}
      title={title}
    />,
  );
}

describe("SongHeader", () => {
  it("shows the extra detail separately from the song name", () => {
    renderSongHeader("Song A - 2011 Remaster");

    expect(screen.getByText("Song A")).toBeInTheDocument();
    expect(screen.getByText("2011 Remaster")).toBeInTheDocument();
  });

  it("keeps the detail in the heading, so screen readers get the full title", () => {
    renderSongHeader("Song A - 2011 Remaster");

    expect(
      screen.getByRole("heading", { level: 1, name: "Song A 2011 Remaster" }),
    ).toBeInTheDocument();
  });

  it("shows a title without extra detail as it is", () => {
    renderSongHeader("Song A");

    expect(
      screen.getByRole("heading", { level: 1, name: "Song A" }),
    ).toBeInTheDocument();
  });
});
