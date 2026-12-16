import { AlbumArt } from "@/components/songDisplay/SongCard";
import { formatDate } from "@/utils/formatDate";
import { splitTitle } from "@/utils/splitTitle";

interface SongHeaderProps {
  album: string;
  artist: string;
  dateAdded: Date | undefined;
  imageUrl: string | null;
  title: string;
}

export function SongHeader({
  album,
  artist,
  dateAdded,
  imageUrl,
  title,
}: SongHeaderProps) {
  const { detail, name } = splitTitle(title);

  return (
    <div className="flex items-start gap-x-4">
      <AlbumArt album={album} imageUrl={imageUrl} />
      <div className="flex min-w-0 flex-col gap-y-0.5 wrap-break-word">
        <h1>
          <span className="line-clamp-2 text-lg font-bold">{name}</span>
          {detail && (
            <span className="line-clamp-2 text-sm text-muted">{detail}</span>
          )}
        </h1>
        <p>{artist}</p>
        {dateAdded && (
          <p className="text-sm text-muted">Added {formatDate(dateAdded)}</p>
        )}
      </div>
    </div>
  );
}
