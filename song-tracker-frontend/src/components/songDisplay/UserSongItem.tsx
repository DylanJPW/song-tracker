import type { UserSong } from "@/api/schemas/UserSongSchema";
import { DifficultyDots } from "@/components/songDisplay/DifficultyDots";
import { SongCard } from "@/components/songDisplay/SongCard";
import { SongRowLink } from "@/components/songDisplay/SongRowLink";
import { statusTheme } from "@/components/songDisplay/statusTheme";
import { needsCapo, NO_CAPO_LABEL } from "@/utils/capo";
import { formatRelativeDate } from "@/utils/formatRelativeDate";

interface Activity {
  highlight: boolean;
  label: string;
}

function describeActivity({
  dateAdded,
  lastPractised,
  status,
}: UserSong): Activity | null {
  if (status === "WANT_TO_LEARN") {
    return { highlight: false, label: `Added ${formatRelativeDate(dateAdded)}` };
  }

  if (lastPractised !== null) {
    return {
      highlight: false,
      label: `Practised ${formatRelativeDate(lastPractised)}`,
    };
  }

  return status === "LEARNING"
    ? { highlight: true, label: "Not practised" }
    : null;
}

function describeCapo(capo: number | null): string {
  return needsCapo(capo) ? `Capo ${capo}` : NO_CAPO_LABEL;
}

interface UserSongItemProps {
  userSong: UserSong;
}

export function UserSongItem({ userSong }: UserSongItemProps) {
  const { capo, difficultyRating, song, status } = userSong;
  const activity = describeActivity(userSong);

  return (
    <SongRowLink spotifyId={song.spotifyId} state={{ song, status }}>
      <SongCard
        album={song.album}
        artist={song.artist}
        imageUrl={song.imageUrl}
        title={song.title}
        artSize="compact"
      >
        <div className="flex shrink-0 flex-col items-end gap-y-1 pl-2 text-sm whitespace-nowrap text-muted">
          {activity && (
            <p
              className={
                activity.highlight ? statusTheme[status].text : undefined
              }
            >
              {activity.label}
            </p>
          )}
          <p>{describeCapo(capo)}</p>
          {difficultyRating !== null && (
            <DifficultyDots rating={difficultyRating} />
          )}
        </div>
      </SongCard>
    </SongRowLink>
  );
}