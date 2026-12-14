const SKELETON_ROWS = ["s1", "s2", "s3", "s4", "s5"];

export function SongListSkeleton() {
  return (
    <ul
      aria-hidden={true}
      className="w-full divide-y divide-line border-y border-line"
    >
      {SKELETON_ROWS.map((row) => (
        <li className="flex animate-pulse items-center gap-x-3 p-3" key={row}>
          <div className="size-25 shrink-0 rounded-sm bg-surface-hover" />
          <div className="flex min-w-0 grow flex-col gap-y-2">
            <div className="h-4 w-1/2 rounded bg-surface-hover" />
            <div className="h-3 w-1/3 rounded bg-surface-hover" />
            <div className="h-3 w-2/5 rounded bg-surface-hover" />
          </div>
        </li>
      ))}
    </ul>
  );
}
