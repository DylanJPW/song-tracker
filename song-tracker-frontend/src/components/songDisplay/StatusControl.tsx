import {
  type SongStatus,
  songStatuses,
  songStatusLabels,
} from "@/api/schemas/UserSongSchema";
import { StatusDot } from "@/components/songDisplay/StatusDot";
import { statusTheme } from "@/components/songDisplay/statusTheme";

const optionStyles =
  "flex min-h-13 cursor-pointer flex-col items-center justify-center gap-y-1.5 rounded-lg px-1 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent";
const unselectedStyles =
  "text-muted hover:bg-surface-hover/50 hover:text-content";

interface StatusControlProps {
  isPending: boolean;
  onChange: (status: SongStatus) => void;
  status: SongStatus;
}

export function StatusControl({
  isPending,
  onChange,
  status,
}: StatusControlProps) {
  const { onTint, tint } = statusTheme[status];

  return (
    <fieldset className="disabled:opacity-60" disabled={isPending}>
      <legend className="sr-only">Status</legend>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface p-1">
        {songStatuses.map((option) => (
          <button
            aria-pressed={option === status}
            className={`${optionStyles} ${option === status ? `${tint} ${onTint}` : unselectedStyles}`}
            key={option}
            onClick={() => onChange(option)}
            type="button"
          >
            <StatusDot status={option} />
            {songStatusLabels[option]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
