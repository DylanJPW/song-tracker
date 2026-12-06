import {
  type SongStatus,
  songStatusLabels,
  type UserSong,
} from "@/api/schemas/UserSongSchema";
import { UserSongList } from "@/components/songDisplay/UserSongList";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getUserSongs } from "@/api/userSongs";
import { useParams } from "react-router";

interface SongListByStatusProps {
  status: SongStatus;
  songs: UserSong[];
}

function SongListByStatus({ status, songs }: SongListByStatusProps) {
  return (
    <section className="w-full max-w-2xl" key={status}>
      <h2 className="mb-2 flex items-baseline gap-x-2 text-lg font-bold">
        {songStatusLabels[status]}
        <span className="text-sm font-normal text-slate-400">
          {songs.length}
        </span>
      </h2>
      {songs.length === 0 ? (
        <p className="text-sm text-slate-400">Nothing here yet.</p>
      ) : (
        <UserSongList userSongs={songs} />
      )}
    </section>
  );
}

export function SongListPage() {
  const { status } = useParams();

  const { data: userSongs } = useSuspenseQuery({
    queryFn: getUserSongs,
    queryKey: ["userSongs"],
    select: (all) => all.filter((s) => s.status === status),
  });

  return <SongListByStatus status={"WANT_TO_LEARN"} songs={userSongs} />;
}
