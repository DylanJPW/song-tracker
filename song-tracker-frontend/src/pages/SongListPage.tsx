import * as v from "valibot";
import {
  type SongStatus,
  songStatusLabels,
  SongStatusSchema,
  type UserSong,
} from "@/api/schemas/UserSongSchema";
import { UserSongList } from "@/components/songDisplay/UserSongList";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getUserSongs } from "@/api/userSongs";
import { Navigate, useParams } from "react-router";
import { Header } from "@/components/Header";

interface SongListByStatusProps {
  userSongs: UserSong[];
}

function SongListByStatus({ userSongs }: SongListByStatusProps) {
  return (
    <div>
      {userSongs.length === 0 ? (
        <p className="text-sm text-slate-400">Nothing here yet.</p>
      ) : (
        <UserSongList userSongs={userSongs} />
      )}
    </div>
  );
}

interface SongListContentProps {
  status: SongStatus;
}

function SongListContent({ status }: SongListContentProps) {
  const { data: userSongs } = useSuspenseQuery({
    queryFn: getUserSongs,
    queryKey: ["userSongs"],
    select: (all) => all.filter((s) => s.status === status),
  });

  return (
    <section className="w-full max-w-2xl">
      <Header title={songStatusLabels[status]} showBackButton />
      <SongListByStatus userSongs={userSongs} />
    </section>
  );
}

export function SongListPage() {
  const { status } = useParams();

  if (!v.is(SongStatusSchema, status)) {
    return <Navigate replace to="/songs" />;
  }

  return <SongListContent status={status} />; // status is SongStatus here
}