import {
  type SongStatus,
  songStatusLabels,
} from "@/api/schemas/UserSongSchema";
import { statusTheme } from "@/components/songDisplay/statusTheme";

interface StatusBadgeProps {
  status: SongStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { onTint, tint } = statusTheme[status];

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${tint} ${onTint}`}
    >
      {songStatusLabels[status]}
    </span>
  );
}
