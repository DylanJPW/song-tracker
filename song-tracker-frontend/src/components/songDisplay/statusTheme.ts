import type { SongStatus } from "@/api/schemas/UserSongSchema";

interface StatusTheme {
  dot: string;
  onTint: string;
  text: string;
  tint: string;
}

export const statusTheme: Record<SongStatus, StatusTheme> = {
  LEARNED: {
    dot: "bg-green-400",
    onTint: "text-green-200",
    text: "text-green-300",
    tint: "bg-green-900",
  },
  LEARNING: {
    dot: "bg-amber-400",
    onTint: "text-amber-200",
    text: "text-amber-300",
    tint: "bg-amber-900",
  },
  WANT_TO_LEARN: {
    dot: "bg-slate-400",
    onTint: "text-slate-200",
    text: "text-slate-300",
    tint: "bg-slate-700",
  },
};
