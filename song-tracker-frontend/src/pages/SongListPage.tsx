import * as v from "valibot";
import {
  type SongStatus,
  songStatusLabels,
  SongStatusSchema,
  type UserSong,
} from "@/api/schemas/UserSongSchema";
import { StatusDot } from "@/components/songDisplay/StatusDot";
import { UserSongList } from "@/components/songDisplay/UserSongList";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getUserSongs } from "@/api/userSongs";
import { Navigate, useParams } from "react-router";
import { Header } from "@/components/Header";
import { Head } from "@/components/Head";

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

  const statusLabel = songStatusLabels[status];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-4 md:pt-6">
      <Head title={statusLabel} />
      <section>
        <Header
          icon={<StatusDot status={status} />}
          showBackButton
          title={statusLabel}
        />
        <SongListByStatus userSongs={userSongs} />
      </section>
    </div>
  );
}

export function SongListPage() {
  const { status } = useParams();

  if (!v.is(SongStatusSchema, status)) {
    return <Navigate replace to="/songs" />;
  }

  return <SongListContent status={status} />;
}
