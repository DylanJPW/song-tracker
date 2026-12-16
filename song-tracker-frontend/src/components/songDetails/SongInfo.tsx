import type { ReactNode } from "react";
import type { UserSong } from "@/api/schemas/UserSongSchema";
import { NO_CAPO_LABEL, needsCapo } from "@/utils/capo";
import { formatDate } from "@/utils/formatDate";

interface InfoRowProps {
  label: string;
  value: ReactNode;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex justify-between gap-x-4 border-t border-line/40 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

interface SongInfoProps {
  userSong: UserSong;
}

export function SongInfo({ userSong }: SongInfoProps) {
  const { capo, difficultyRating, lastPractised } = userSong;

  return (
    <section
      aria-labelledby="song-info-heading"
      className="rounded-xl bg-surface px-4 pt-4 pb-1.5"
    >
      <h2 className="mb-3 font-medium" id="song-info-heading">
        Song info
      </h2>
      <dl className="text-sm">
        {lastPractised && (
          <InfoRow label="Last Practised" value={formatDate(lastPractised)} />
        )}
        <InfoRow
          label="Capo"
          value={needsCapo(capo) ? `Fret ${capo}` : NO_CAPO_LABEL}
        />
        <InfoRow
          label="Difficulty"
          value={
            difficultyRating === null ? "Not rated" : `${difficultyRating} / 5`
          }
        />
      </dl>
    </section>
  );
}
