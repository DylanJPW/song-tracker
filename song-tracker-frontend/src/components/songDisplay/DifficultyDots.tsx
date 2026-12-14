const DOT_KEYS = ["first", "second", "third", "fourth", "fifth"] as const;
const MAX_DIFFICULTY = DOT_KEYS.length;

interface DifficultyDotsProps {
  rating: number;
}

export function DifficultyDots({ rating }: DifficultyDotsProps) {
  return (
    <div className="flex items-center">
      <span className="sr-only">
        Difficulty {rating} of {MAX_DIFFICULTY}
      </span>
      <div aria-hidden={true} className="flex gap-x-0.5">
        {DOT_KEYS.map((key, index) => (
          <span
            className={`size-1.5 rounded-full ${index < rating ? "bg-accent" : "bg-line"}`}
            key={key}
          />
        ))}
      </div>
    </div>
  );
}
