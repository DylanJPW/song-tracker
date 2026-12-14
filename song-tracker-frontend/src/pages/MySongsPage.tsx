import { useSuspenseQuery } from "@tanstack/react-query";
import { FiChevronRight, FiMusic } from "react-icons/fi";
import { Link } from "react-router";
import {
  type SongStatus,
  songStatuses,
  songStatusLabels,
  type UserSong,
} from "@/api/schemas/UserSongSchema";
import { getUserSongs } from "@/api/userSongs";
import { EmptyState } from "@/components/EmptyState";
import { emptyStateActionClass } from "@/components/emptyStateAction";
import { Head } from "@/components/Head";
import { Header } from "@/components/Header";
import { CoverMosaic } from "@/components/songDisplay/CoverMosaic";
import { StatusDot } from "@/components/songDisplay/StatusDot";
import { formatRelativeDate } from "@/utils/formatRelativeDate";
import { staggerStyle } from "@/utils/staggerStyle";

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

function latestDate(dates: (Date | null)[]): Date | null {
  let latest: Date | null = null;

  for (const date of dates) {
    if (date !== null && (latest === null || date > latest)) {
      latest = date;
    }
  }

  return latest;
}

function describeActivity(
  status: SongStatus,
  userSongs: UserSong[],
): string | null {
  if (status === "WANT_TO_LEARN") {
    const lastAdded = latestDate(userSongs.map((s) => s.dateAdded));
    return lastAdded ? `last added ${formatRelativeDate(lastAdded)}` : null;
  }

  const lastPractised = latestDate(userSongs.map((s) => s.lastPractised));
  if (lastPractised) {
    return `practised ${formatRelativeDate(lastPractised)}`;
  }

  return status === "LEARNING" ? "not practised yet" : null;
}

function describeGroup(status: SongStatus, userSongs: UserSong[]): string {
  if (userSongs.length === 0) {
    return "No songs yet";
  }

  const count = `${userSongs.length} ${userSongs.length === 1 ? "song" : "songs"}`;
  const activity = describeActivity(status, userSongs);

  return activity ? `${count} · ${activity}` : count;
}

const TILE_COVER_CLASSES =
  "md:aspect-square md:h-auto md:w-full md:[&>svg]:size-12";

interface StatusCardProps {
  status: SongStatus;
  userSongs: UserSong[];
}

function StatusCard({ status, userSongs }: StatusCardProps) {
  return (
    <Link
      className="group flex items-center gap-x-3 rounded-lg bg-surface p-3 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:bg-surface-hover md:flex-col md:items-stretch md:gap-y-3"
      to={`/songs/status/${status}`}
    >
      <CoverMosaic
        className={TILE_COVER_CLASSES}
        imageUrls={userSongs.map((s) => s.song.imageUrl)}
      />
      <div className="flex min-w-0 grow flex-col gap-y-1">
        <div className="flex items-center gap-x-2">
          <StatusDot status={status} />
          <p className="line-clamp-1 font-medium">
            {songStatusLabels[status]}
          </p>
        </div>
        <p className="line-clamp-1 text-sm text-muted">
          {describeGroup(status, userSongs)}
        </p>
      </div>
      <FiChevronRight
        aria-hidden={true}
        className="shrink-0 text-muted transition-colors group-hover:text-content md:hidden"
        size={20}
      />
    </Link>
  );
}

export function MySongsPage() {
  const { data: userSongs } = useSuspenseQuery({
    queryFn: getUserSongs,
    queryKey: ["userSongs"],
  });

  const grouped = groupByStatus(userSongs);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-4 md:max-w-5xl md:pt-6">
      <Head title="My Songs" />
      <Header title="My Songs" />
      {userSongs.length === 0 ? (
        <EmptyState
          action={
            <Link className={emptyStateActionClass} to="/search">
              Search for songs
            </Link>
          }
          body="Search for a song you want to learn and add it to your list."
          icon={<FiMusic />}
          title="Start your song list"
        />
      ) : (
        <ul className="flex flex-col gap-y-3 md:grid md:grid-cols-3 md:gap-4">
          {songStatuses.map((status, index) => (
            <li
              className="motion-safe:animate-fade-in-up"
              key={status}
              style={staggerStyle(index)}
            >
              <StatusCard status={status} userSongs={grouped[status]} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}