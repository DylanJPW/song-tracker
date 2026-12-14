import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { buildUserSong } from "@/test-fixtures";
import { UserSongItem } from "./UserSongItem";

function renderUserSongItem(userSong = buildUserSong()) {
  return render(
    <MemoryRouter>
      <UserSongItem userSong={userSong} />
    </MemoryRouter>,
  );
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

describe("UserSongItem", () => {
  it("renders the song information", () => {
    renderUserSongItem();

    expect(screen.getByText("Song A")).toBeInTheDocument();
    expect(screen.getByText("Album A")).toBeInTheDocument();
    expect(screen.getByText("Artist A")).toBeInTheDocument();
  });

  it("does not repeat the status, since every row in the list shares it", () => {
    renderUserSongItem(buildUserSong({ status: "LEARNING" }));

    expect(screen.queryByText("Learning")).not.toBeInTheDocument();
  });

  it("shows the capo position when one is set", () => {
    renderUserSongItem(buildUserSong({ capo: 2 }));

    expect(screen.getByText("Capo 2")).toBeInTheDocument();
  });

  it.each([null, 0])("says no capo is needed when capo is %s", (capo) => {
    renderUserSongItem(buildUserSong({ capo }));

    expect(screen.getByText("No capo needed")).toBeInTheDocument();
  });

  it("describes the difficulty rating in words for screen readers", () => {
    renderUserSongItem(buildUserSong({ difficultyRating: 3 }));

    expect(screen.getByText("Difficulty 3 of 5")).toBeInTheDocument();
  });

  it("leaves difficulty out when it hasn't been rated", () => {
    renderUserSongItem(buildUserSong({ difficultyRating: null }));

    expect(screen.queryByText(/Difficulty/)).not.toBeInTheDocument();
  });

  it("shows when a song was added on the Want to learn list", () => {
    renderUserSongItem(
      buildUserSong({ dateAdded: new Date(), status: "WANT_TO_LEARN" }),
    );

    expect(screen.getByText("Added today")).toBeInTheDocument();
  });

  it("shows when a song was last practised", () => {
    renderUserSongItem(
      buildUserSong({ lastPractised: daysAgo(2), status: "LEARNING" }),
    );

    expect(screen.getByText("Practised 2 days ago")).toBeInTheDocument();
  });

  it("flags a song being learned that hasn't been practised yet", () => {
    renderUserSongItem(
      buildUserSong({ lastPractised: null, status: "LEARNING" }),
    );

    expect(screen.getByText("Not practised")).toBeInTheDocument();
  });

  it("shows nothing about practice for a learned song never practised", () => {
    renderUserSongItem(
      buildUserSong({ lastPractised: null, status: "LEARNED" }),
    );

    expect(screen.queryByText(/practised/i)).not.toBeInTheDocument();
  });

  it("links to the song details page", () => {
    renderUserSongItem();

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/songs/spotify-a",
    );
  });
});
