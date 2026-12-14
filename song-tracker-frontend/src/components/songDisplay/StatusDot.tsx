import type { SongStatus } from "@/api/schemas/UserSongSchema";
import { statusTheme } from "@/components/songDisplay/statusTheme";

interface StatusDotProps {
  status: SongStatus;
}

export function StatusDot({ status }: StatusDotProps) {
  return (
    <span
      aria-hidden={true}
      className={`inline-block size-2 shrink-0 rounded-full ${statusTheme[status].dot}`}
    />
  );
}
