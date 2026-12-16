import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { toast } from "react-toastify";
import * as v from "valibot";
import { SpotifySong } from "@/api/schemas/SongSchema";
import type { UpdateUserSong, UserSong } from "@/api/schemas/UserSongSchema";
import { getSpotifySong } from "@/api/songs";
import { getUserSongs, saveUserSong, updateUserSong } from "@/api/userSongs";
import { Head } from "@/components/Head";
import { LoadingOrError } from "@/components/LoadingOrError";
import { BackLink } from "@/components/navigation/BackLink";
import { SongHeader } from "@/components/songDetails/SongHeader";
import { SongInfo } from "@/components/songDetails/SongInfo";
import { StatusControl } from "@/components/songDisplay/StatusControl";
import { useAuth } from "@/context/AuthContext";

const primaryActionStyles =
  "flex min-h-12 cursor-pointer items-center justify-center rounded-lg bg-accent px-4 font-medium text-page transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60";

type UserSongChanges = Omit<UpdateUserSong, "id">;

type UserSongChangeHandler = <K extends keyof UserSongChanges>(
  field: K,
  value: Required<UserSongChanges>[K],
) => void;

interface SongActionsProps {
  isLoggedIn: boolean;
  isLoggingPractice: boolean;
  isSaving: boolean;
  isUpdating: boolean;
  onSave: () => void;
  onUserSongChange: UserSongChangeHandler;
  userSong: UserSong | undefined;
}

function SongActions({
  isLoggedIn,
  isLoggingPractice,
  isSaving,
  isUpdating,
  onSave,
  onUserSongChange,
  userSong,
}: SongActionsProps) {
  if (userSong !== undefined) {
    return (
      <div className="flex flex-col gap-y-4">
        <StatusControl
          isPending={isUpdating}
          onChange={(status) => onUserSongChange("status", status)}
          status={userSong.status}
        />
        <button
          className={primaryActionStyles}
          disabled={isUpdating}
          onClick={() => onUserSongChange("lastPractised", new Date())}
          type="button"
        >
          {isLoggingPractice ? "Updating..." : "Practised today"}
        </button>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <Link className={primaryActionStyles} to="/login">
        Log in to save this song
      </Link>
    );
  }

  return (
    <button
      className={primaryActionStyles}
      disabled={isSaving}
      onClick={onSave}
      type="button"
    >
      {isSaving ? "Saving..." : "Want to learn"}
    </button>
  );
}

interface SongDetailsProps {
  spotifyId: string;
}

function SongDetails({ spotifyId }: SongDetailsProps) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();

  const seed = v.safeParse(
    SpotifySong,
    (location.state as { song?: unknown } | null)?.song,
  );

  const songQuery = useQuery({
    queryFn: () => getSpotifySong(spotifyId),
    queryKey: ["spotifySong", spotifyId],
    staleTime: Number.POSITIVE_INFINITY,
    ...(seed.success ? { initialData: seed.output } : {}),
  });

  const userSongsQuery = useQuery({
    enabled: isLoggedIn,
    queryFn: getUserSongs,
    queryKey: ["userSongs"],
  });

  const userSong = userSongsQuery.data?.find(
    (entry) => entry.song.spotifyId === spotifyId,
  );

  const saveMutation = useMutation({
    mutationFn: () => saveUserSong(spotifyId),
    onError: () => toast.error("Could not save that song. Try again."),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ["userSongs"] });
      toast.success(`Saved ${saved.song.title}`);
    },
  });

  const userSongMutation = useMutation({
    mutationFn: (changes: UpdateUserSong) => updateUserSong(changes),
    onError: () => toast.error("Could not update that song. Try again."),
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: ["userSongs"] });
      toast.success(`Successfully updated ${updated.song.title}`);
    },
  });

  const isLoggingPractice =
    userSongMutation.isPending &&
    userSongMutation.variables.lastPractised !== undefined;

  const handleUserSongChange: UserSongChangeHandler = (field, value) => {
    if (userSong === undefined) {
      return;
    }

    userSongMutation.mutate({
      id: userSong.id,
      ...({ [field]: value } as Pick<UserSongChanges, typeof field>),
    });
  };

  if (songQuery.isPending) {
    return <LoadingOrError />;
  }

  if (songQuery.isError) {
    return <LoadingOrError error={songQuery.error} />;
  }

  const song = songQuery.data;

  return (
    <div className="flex flex-col items-center p-4">
      <Head title={`${song.title} - SongTracker`} />
      <div className="flex w-full max-w-md flex-col gap-y-4">
        <BackLink />
        <SongHeader
          album={song.album}
          artist={song.artist}
          dateAdded={userSong?.dateAdded}
          imageUrl={song.imageUrl}
          title={song.title}
        />
        <SongActions
          isLoggedIn={isLoggedIn}
          isLoggingPractice={isLoggingPractice}
          isSaving={saveMutation.isPending}
          isUpdating={userSongMutation.isPending}
          onSave={() => saveMutation.mutate()}
          onUserSongChange={handleUserSongChange}
          userSong={userSong}
        />
        {userSong && <SongInfo userSong={userSong} />}
      </div>
    </div>
  );
}

export function SongDetailsPage() {
  const { spotifyId } = useParams();

  if (spotifyId === undefined) {
    return <p className="p-4">That song link is missing an id.</p>;
  }

  return <SongDetails spotifyId={spotifyId} />;
}
