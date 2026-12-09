import { useSuspenseQuery } from "@tanstack/react-query";
import {
  type SongStatus,
  songStatuses,
  songStatusLabels,
  type UserSong,
} from "@/api/schemas/UserSongSchema";
import { getUserSongs } from "@/api/userSongs";
import { AlbumArt } from "@/components/songDisplay/SongCard";
import { StatusDot } from "@/components/songDisplay/StatusDot";
import { Link } from "react-router";
import { Header } from "@/components/Header";
import { Head } from "@/components/Head";

function groupByStatus(userSongs: UserSong[]): Record<SongStatus, UserSong[]> {
  const grouped: Record<SongStatus, UserSong[]> = {
    LEARNED: [],
    LEARNING: [],
    WANT_TO_LEARN: [],
  };

  for (const userSong of userSongs) {
    grouped[userSong.status].push(userSong);
  }

  return grouped;
}

export function MySongsPage() {
  const { data: userSongs } = useSuspenseQuery({
    queryFn: getUserSongs,
    queryKey: ["userSongs"],
  });

  if (userSongs.length === 0) {
    return (
      <p className="mt-50 flex flex-col items-center text-2xl">
        No songs added
      </p>
    );
  }

  const grouped = groupByStatus(userSongs);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <Head title="My Songs" />
      <Header title="My Songs" />
      <div className="w-full divide-y divide-line border-y border-line">
        {songStatuses.map((status) => {
          const firstSongInGroup =
            grouped[status].length > 0 ? grouped[status][0] : null;
          return (
            <Link
              className="group block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              to={`/songs/status/${status}`}
              key={status}
            >
              <div className="flex grow flex-row items-center gap-x-3 bg-surface p-3 transition-colors group-hover:bg-surface-hover group-active:bg-surface-hover">
                <AlbumArt
                  album={firstSongInGroup?.song.album ?? ""}
                  imageUrl={firstSongInGroup?.song.imageUrl ?? null}
                />
                <div className="flex min-w-0 grow flex-col gap-y-1">
                  <div className="flex items-center gap-x-2">
                    <StatusDot status={status} />
                    <p className="line-clamp-1 font-medium" title={status}>
                      {songStatusLabels[status]}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
