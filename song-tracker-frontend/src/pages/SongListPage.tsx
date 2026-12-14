import { useSuspenseQuery } from "@tanstack/react-query";
import type { IconType } from "react-icons";
import { FiAward, FiMusic, FiSearch } from "react-icons/fi";
import { Link, Navigate, useParams } from "react-router";
import * as v from "valibot";
import {
  type SongStatus,
  songStatusLabels,
  SongStatusSchema,
  type UserSong,
} from "@/api/schemas/UserSongSchema";
import { getUserSongs } from "@/api/userSongs";
import { EmptyState } from "@/components/EmptyState";
import { emptyStateActionClass } from "@/components/emptyStateAction";
import { Head } from "@/components/Head";
import { Header } from "@/components/Header";
import type { ParentPage } from "@/components/navigation/BackLink";
import { StatusDot } from "@/components/songDisplay/StatusDot";
import { UserSongList } from "@/components/songDisplay/UserSongList";

const MY_SONGS: ParentPage = { label: "My Songs", to: "/songs" };

interface EmptyListContent {
  body: string;
  icon: IconType;
  linkLabel: string;
  linkTo: string;
  title: string;
}

const emptyListContent: Record<SongStatus, EmptyListContent> = {
  LEARNED: {
    body: "When you can play a song the whole way through, set it to Learned from its page.",
    icon: FiAward,
    linkLabel: "Go to Learning",
    linkTo: "/songs/status/LEARNING",
    title: "Songs you've learned will show up here",
  },
  LEARNING: {
    body: "Open a song from your Want to Learn list and set it to Learning when you start practising it.",
    icon: FiMusic,
    linkLabel: "Go to Want to learn",
    linkTo: "/songs/status/WANT_TO_LEARN",
    title: "Pick a song to start learning",
  },
  WANT_TO_LEARN: {
    body: "Search for a song, add it to your list, and set it to Learning when you're ready.",
    icon: FiSearch,
    linkLabel: "Search for songs",
    linkTo: "/search",
    title: "Find your next song",
  },
};

interface SongListByStatusProps {
  status: SongStatus;
  userSongs: UserSong[];
}

function SongListByStatus({ status, userSongs }: SongListByStatusProps) {
  if (userSongs.length > 0) {
    return (
      <div className="motion-safe:animate-fade-in-up md:max-w-3xl">
        <UserSongList userSongs={userSongs} />
      </div>
    );
  }

  const {
    body,
    icon: Icon,
    linkLabel,
    linkTo,
    title,
  } = emptyListContent[status];

  return (
    <EmptyState
      action={
        <Link className={emptyStateActionClass} to={linkTo}>
          {linkLabel}
        </Link>
      }
      body={body}
      icon={<Icon />}
      title={title}
    />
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
    <div className="mx-auto w-full max-w-2xl px-4 pb-4 md:max-w-5xl md:pt-6">
      <Head title={statusLabel} />
      <section>
        <Header
          icon={<StatusDot status={status} />}
          parent={MY_SONGS}
          title={statusLabel}
        />
        <SongListByStatus status={status} userSongs={userSongs} />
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