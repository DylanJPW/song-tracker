import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { toast } from "react-toastify";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserSong } from "@/api/schemas/UserSongSchema";
import { getSpotifySong } from "@/api/songs";
import { getUserSongs, saveUserSong, updateUserSong } from "@/api/userSongs";
import { useAuth } from "@/context/AuthContext";
import { buildSong, buildSpotifySong, buildUserSong } from "@/test-fixtures";
import { SongDetailsPage } from "./SongDetailsPage";

vi.mock("@/api/songs", () => ({
  getSpotifySong: vi.fn(),
}));

vi.mock("@/api/userSongs", () => ({
  getUserSongs: vi.fn(),
  saveUserSong: vi.fn(),
  updateUserSong: vi.fn(),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

vi.mock("react-toastify", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

interface RenderOptions {
  isLoggedIn?: boolean;
  path?: string;
  state?: unknown;
  userSongs?: UserSong[];
}

function renderSongDetailsPage({
  isLoggedIn = false,
  path = "/songs/spotify-a",
  state = null,
  userSongs = [],
}: RenderOptions = {}) {
  vi.mocked(useAuth).mockReturnValue({
    authToken: isLoggedIn ? "token" : null,
    isLoggedIn,
    login: vi.fn(),
    logout: vi.fn(),
  });
  vi.mocked(getUserSongs).mockResolvedValue(userSongs);

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return {
    user: userEvent.setup(),
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[{ pathname: path, state }]}>
          <Routes>
            <Route element={<SongDetailsPage />} path="/songs/:spotifyId" />
            <Route element={<SongDetailsPage />} path="/songs" />
            <Route element={<p>Log in page</p>} path="/login" />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    ),
  };
}

describe("SongDetailsPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getSpotifySong).mockResolvedValue(buildSpotifySong());
  });

  describe("loading the song", () => {
    it("renders straight from router state without hitting the network", async () => {
      renderSongDetailsPage({ state: { song: buildSong() } });

      expect(
        await screen.findByRole("heading", { level: 1, name: "Song A" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("img", { name: "Album art for Album A" }),
      ).toBeInTheDocument();
      expect(screen.getByText("Artist A")).toBeInTheDocument();
      expect(getSpotifySong).not.toHaveBeenCalled();
    });

    it("fetches the song on a cold load, when there is no router state", async () => {
      renderSongDetailsPage();

      expect(
        await screen.findByRole("heading", { level: 1, name: "Song A" }),
      ).toBeInTheDocument();
      expect(getSpotifySong).toHaveBeenCalledWith("spotify-a");
    });

    it("ignores malformed router state and fetches instead of throwing", async () => {
      renderSongDetailsPage({ state: { song: { title: "Only a title" } } });

      expect(
        await screen.findByRole("heading", { level: 1, name: "Song A" }),
      ).toBeInTheDocument();
      expect(getSpotifySong).toHaveBeenCalledWith("spotify-a");
    });

    it("shows the error rather than a blank page when the song cannot be loaded", async () => {
      vi.mocked(getSpotifySong).mockRejectedValue(new Error("Failed to fetch"));

      renderSongDetailsPage();

      expect(await screen.findByText("Failed to fetch")).toBeInTheDocument();
    });

    it("tells the user when the route has no spotify id", () => {
      renderSongDetailsPage({ path: "/songs" });

      expect(
        screen.getByText("That song link is missing an id."),
      ).toBeInTheDocument();
      expect(getSpotifySong).not.toHaveBeenCalled();
    });

    it("sets the document title from the song", async () => {
      renderSongDetailsPage({ state: { song: buildSong() } });

      await waitFor(() => {
        expect(document.title).toBe("Song A - SongTracker");
      });
    });
  });

  describe("when logged out", () => {
    it("offers a link to log in instead of a save button", async () => {
      renderSongDetailsPage({ state: { song: buildSong() } });

      expect(
        await screen.findByRole("link", { name: "Log in to save this song" }),
      ).toHaveAttribute("href", "/login");
      expect(
        screen.queryByRole("button", { name: "Want to learn" }),
      ).not.toBeInTheDocument();
    });

    it("does not request the user library", async () => {
      renderSongDetailsPage({ state: { song: buildSong() } });

      await screen.findByRole("link", { name: "Log in to save this song" });

      expect(getUserSongs).not.toHaveBeenCalled();
    });
  });

  describe("when the song is not saved yet", () => {
    it("saves the song by its spotify id", async () => {
      vi.mocked(saveUserSong).mockResolvedValue(buildUserSong());

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
      });

      await user.click(
        await screen.findByRole("button", { name: "Want to learn" }),
      );

      await waitFor(() => {
        expect(saveUserSong).toHaveBeenCalledWith("spotify-a");
      });
      expect(saveUserSong).toHaveBeenCalledTimes(1);
    });

    it("disables the button while the save is in flight, so a double click cannot save twice", async () => {
      vi.mocked(saveUserSong).mockReturnValue(
        new Promise<UserSong>(() => undefined),
      );

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
      });

      await user.click(
        await screen.findByRole("button", { name: "Want to learn" }),
      );

      const button = await screen.findByRole("button", { name: "Saving..." });

      expect(button).toBeDisabled();

      await user.click(button);

      expect(saveUserSong).toHaveBeenCalledTimes(1);
    });

    it("tells the user when the save fails, instead of failing silently", async () => {
      vi.mocked(saveUserSong).mockRejectedValue(new Error("nope"));

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
      });

      await user.click(
        await screen.findByRole("button", { name: "Want to learn" }),
      );

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          "Could not save that song. Try again.",
        );
      });
    });

    it("shows no song info for a song that is not saved", async () => {
      renderSongDetailsPage({ isLoggedIn: true, state: { song: buildSong() } });

      await screen.findByRole("button", { name: "Want to learn" });

      expect(
        screen.queryByRole("heading", { name: "Song info" }),
      ).not.toBeInTheDocument();
      expect(screen.queryByText("Capo")).not.toBeInTheDocument();
      expect(screen.queryByText("Difficulty")).not.toBeInTheDocument();
      expect(screen.queryByText(/^Added/u)).not.toBeInTheDocument();
      expect(
        screen.queryByRole("group", { name: "Status" }),
      ).not.toBeInTheDocument();
    });
  });

  describe("when the song is already saved", () => {
    const saved = buildUserSong({
      capo: 2,
      difficultyRating: 4,
      id: 10,
      song: buildSong(),
      status: "LEARNING",
    });

    it("shows the status control set to the current status", async () => {
      renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      expect(
        await screen.findByRole("button", { name: "Learning", pressed: true }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Want to learn", pressed: true }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole("group", { name: "Status" })).toBeInTheDocument();
    });

    it("patches the saved song when another status is chosen", async () => {
      vi.mocked(updateUserSong).mockResolvedValue({
        ...saved,
        status: "LEARNED",
      });

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      await user.click(await screen.findByRole("button", { name: "Learned" }));

      await waitFor(() => {
        expect(updateUserSong).toHaveBeenCalledWith({
          id: 10,
          status: "LEARNED",
        });
      });
      expect(updateUserSong).toHaveBeenCalledTimes(1);
    });

    it("tells the user when the status change fails", async () => {
      vi.mocked(updateUserSong).mockRejectedValue(new Error("nope"));

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      await user.click(await screen.findByRole("button", { name: "Learned" }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          "Could not update that song. Try again.",
        );
      });
    });

    it("groups the song info under its own heading", async () => {
      renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      const songInfo = within(
        await screen.findByRole("region", { name: "Song info" }),
      );

      expect(
        songInfo.getByRole("heading", { level: 2, name: "Song info" }),
      ).toBeInTheDocument();
      expect(songInfo.getByText("Fret 2")).toBeInTheDocument();
      expect(songInfo.getByText("4 / 5")).toBeInTheDocument();
    });

    it("shows a placeholder rather than a blank for an unrated song", async () => {
      renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [buildUserSong({ difficultyRating: null })],
      });

      expect(await screen.findByText("Not rated")).toBeInTheDocument();
    });

    it.each([null, 0])(
      "says no capo is needed when capo is %s, the same as the list",
      async (capo) => {
        renderSongDetailsPage({
          isLoggedIn: true,
          state: { song: buildSong() },
          userSongs: [buildUserSong({ capo })],
        });

        expect(await screen.findByText("No capo needed")).toBeInTheDocument();
      },
    );

    it("shows when the song was added", async () => {
      const dateAdded = new Date("2026-11-01T12:00:00Z");

      renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [buildUserSong({ dateAdded })],
      });

      const expected = new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
      }).format(dateAdded);

      expect(await screen.findByText(`Added ${expected}`)).toBeInTheDocument();
    });

    it("shows when the song was last practised", async () => {
      const lastPractised = new Date("2026-11-20T12:00:00Z");

      renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [
          buildUserSong({
            dateAdded: new Date("2026-11-01T12:00:00Z"),
            lastPractised,
          }),
        ],
      });

      const expected = new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
      }).format(lastPractised);

      expect(await screen.findByText("Last Practised")).toBeInTheDocument();
      expect(screen.getByText(expected)).toBeInTheDocument();
    });

    it("leaves out the last practised row for a song never practised", async () => {
      renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [buildUserSong({ lastPractised: null })],
      });

      await screen.findByText("Capo");

      expect(screen.queryByText("Last Practised")).not.toBeInTheDocument();
    });

    it("records a practice session for today", async () => {
      vi.mocked(updateUserSong).mockResolvedValue({
        ...saved,
        lastPractised: new Date(),
      });

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      await user.click(
        await screen.findByRole("button", { name: "Practised today" }),
      );

      await waitFor(() => {
        expect(updateUserSong).toHaveBeenCalledWith({
          id: 10,
          lastPractised: expect.any(Date),
        });
      });
      expect(updateUserSong).toHaveBeenCalledTimes(1);
    });

    it("shows that the practice session is being recorded", async () => {
      vi.mocked(updateUserSong).mockReturnValue(
        new Promise<UserSong>(() => undefined),
      );

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      await user.click(
        await screen.findByRole("button", { name: "Practised today" }),
      );

      expect(
        await screen.findByRole("button", { name: "Updating..." }),
      ).toBeDisabled();
    });

    it("keeps the practice button's label while the status is changing", async () => {
      vi.mocked(updateUserSong).mockReturnValue(
        new Promise<UserSong>(() => undefined),
      );

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      await user.click(await screen.findByRole("button", { name: "Learned" }));

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: "Practised today" }),
        ).toBeDisabled();
      });
    });

    it("confirms the update by naming the song", async () => {
      vi.mocked(updateUserSong).mockResolvedValue({
        ...saved,
        lastPractised: new Date(),
      });

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      await user.click(
        await screen.findByRole("button", { name: "Practised today" }),
      );

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith(
          "Successfully updated Song A",
        );
      });
    });

    it("tells the user when recording a practice session fails", async () => {
      vi.mocked(updateUserSong).mockRejectedValue(new Error("nope"));

      const { user } = renderSongDetailsPage({
        isLoggedIn: true,
        state: { song: buildSong() },
        userSongs: [saved],
      });

      await user.click(
        await screen.findByRole("button", { name: "Practised today" }),
      );

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          "Could not update that song. Try again.",
        );
      });
    });
  });
});
