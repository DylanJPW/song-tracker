import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SongStatus, UserSong } from "@/api/schemas/UserSongSchema";
import { getUserSongs } from "@/api/userSongs";
import { buildSong, buildUserSong } from "@/test-fixtures";
import { SongListPage } from "./SongListPage";

vi.mock("@/api/userSongs", () => ({
  getUserSongs: vi.fn(),
}));

function renderSongListPage(path: string, userSongs: UserSong[] = []) {
  vi.mocked(getUserSongs).mockResolvedValue(userSongs);

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Suspense fallback="Loading">
          <Routes>
            <Route element={<SongListPage />} path="/songs/status/:status" />
            <Route element={<p>My Songs page</p>} path="/songs" />
          </Routes>
        </Suspense>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("SongListPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists only the songs with the status in the URL", async () => {
    renderSongListPage("/songs/status/LEARNING", [
      buildUserSong({
        id: 10,
        song: buildSong({ title: "In progress" }),
        status: "LEARNING",
      }),
      buildUserSong({
        id: 11,
        song: buildSong({ spotifyId: "spotify-b", title: "Wanted" }),
        status: "WANT_TO_LEARN",
      }),
    ]);

    expect(await screen.findByText("In progress")).toBeInTheDocument();
    expect(screen.queryByText("Wanted")).not.toBeInTheDocument();
  });

  it.each<[SongStatus, string, string, string]>([
    ["WANT_TO_LEARN", "Find your next song", "Search for songs", "/search"],
    [
      "LEARNING",
      "Pick a song to start learning",
      "Go to Want to learn",
      "/songs/status/WANT_TO_LEARN",
    ],
    [
      "LEARNED",
      "Songs you've learned will show up here",
      "Go to Learning",
      "/songs/status/LEARNING",
    ],
  ])(
    "points an empty %s list to the next step",
    async (status, title, linkName, href) => {
      renderSongListPage(`/songs/status/${status}`);

      expect(await screen.findByText(title)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: linkName })).toHaveAttribute(
        "href",
        href,
      );
    },
  );

  it("keeps the page title when the list is empty", async () => {
    renderSongListPage("/songs/status/LEARNED");

    expect(
      await screen.findByRole("heading", { level: 1, name: "Learned" }),
    ).toBeInTheDocument();
  });

  it("links up to My Songs rather than back through history", async () => {
    renderSongListPage("/songs/status/LEARNING");

    expect(
      await screen.findByRole("link", { name: "Back to My Songs" }),
    ).toHaveAttribute("href", "/songs");
  });

  it("sends an unknown status back to My Songs", async () => {
    renderSongListPage("/songs/status/NOT_A_STATUS");

    expect(await screen.findByText("My Songs page")).toBeInTheDocument();
    expect(getUserSongs).not.toHaveBeenCalled();
  });
});
