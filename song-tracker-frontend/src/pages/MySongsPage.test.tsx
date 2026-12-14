import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserSong } from "@/api/schemas/UserSongSchema";
import { getUserSongs } from "@/api/userSongs";
import { buildSong, buildUserSong } from "@/test-fixtures";
import { MySongsPage } from "./MySongsPage";

vi.mock("@/api/userSongs", () => ({
  getUserSongs: vi.fn(),
}));

function renderMySongsPage(userSongs: UserSong[]) {
  vi.mocked(getUserSongs).mockResolvedValue(userSongs);

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Suspense fallback="Loading">
          <MySongsPage />
        </Suspense>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function findStatusCards() {
  await screen.findByRole("heading", { level: 1, name: "My Songs" });
  return screen.getAllByRole("link");
}

describe("MySongsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("invites the user to search for their first song when they have none", async () => {
    renderMySongsPage([]);

    expect(await screen.findByText("Start your song list")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Search for songs" }),
    ).toHaveAttribute("href", "/search");
  });

  it("keeps the page title when there are no songs", async () => {
    renderMySongsPage([]);

    expect(
      await screen.findByRole("heading", { level: 1, name: "My Songs" }),
    ).toBeInTheDocument();
  });

  it("shows a card for every status, in learning order, linking to its list", async () => {
    renderMySongsPage([buildUserSong()]);

    const cards = await findStatusCards();

    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/songs/status/WANT_TO_LEARN",
      "/songs/status/LEARNING",
      "/songs/status/LEARNED",
    ]);
  });

  it("counts the songs on each card", async () => {
    renderMySongsPage([
      buildUserSong({ id: 10, status: "WANT_TO_LEARN" }),
      buildUserSong({
        id: 11,
        song: buildSong({ spotifyId: "spotify-b" }),
        status: "WANT_TO_LEARN",
      }),
      buildUserSong({
        id: 12,
        song: buildSong({ spotifyId: "spotify-c" }),
        status: "LEARNING",
      }),
    ]);

    const [wantToLearn, learning, learned] = await findStatusCards();

    expect(wantToLearn).toHaveTextContent("2 songs");
    expect(learning).toHaveTextContent("1 song");
    expect(learned).toHaveTextContent("No songs yet");
  });

  it("says when a song was last added to Want to learn", async () => {
    renderMySongsPage([
      buildUserSong({ dateAdded: new Date(), status: "WANT_TO_LEARN" }),
    ]);

    const [wantToLearn] = await findStatusCards();

    expect(wantToLearn).toHaveTextContent("last added today");
  });

  it("says when a song being learned was last practised", async () => {
    renderMySongsPage([
      buildUserSong({ lastPractised: daysAgo(2), status: "LEARNING" }),
    ]);

    const [, learning] = await findStatusCards();

    expect(learning).toHaveTextContent("practised 2 days ago");
  });

  it("flags a Learning list where nothing has been practised yet", async () => {
    renderMySongsPage([
      buildUserSong({ lastPractised: null, status: "LEARNING" }),
    ]);

    const [, learning] = await findStatusCards();

    expect(learning).toHaveTextContent("not practised yet");
  });
});
