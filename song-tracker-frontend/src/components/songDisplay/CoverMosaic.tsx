import { AlbumArt } from "@/components/songDisplay/SongCard";

const MOSAIC_SIZE = 64;
const MOSAIC_CLASSES = "size-16 shrink-0 overflow-hidden rounded-md";
const MOSAIC_SLOTS = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const;

interface CoverMosaicProps {
  className?: string;
  imageUrls: (string | null)[];
}

export function CoverMosaic({ className = "", imageUrls }: CoverMosaicProps) {
  const covers = [...new Set(imageUrls.filter((url) => url !== null))];
  const classes = `${MOSAIC_CLASSES} ${className}`;

  if (covers.length === 0) {
    return <AlbumArt className={classes} imageUrl={null} size={MOSAIC_SIZE} />;
  }

  if (covers.length < MOSAIC_SLOTS.length) {
    return (
      <img
        alt=""
        className={`object-cover ${classes}`}
        height={MOSAIC_SIZE}
        loading="lazy"
        src={covers[0]}
        width={MOSAIC_SIZE}
      />
    );
  }

  return (
    <div className={`grid grid-cols-2 grid-rows-2 gap-px ${classes}`}>
      {MOSAIC_SLOTS.map((slot, index) => (
        <img
          alt=""
          className="size-full object-cover"
          height={MOSAIC_SIZE / 2}
          key={slot}
          loading="lazy"
          src={covers[index]}
          width={MOSAIC_SIZE / 2}
        />
      ))}
    </div>
  );
}
