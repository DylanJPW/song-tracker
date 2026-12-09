const MS_PER_DAY = 24 * 60 * 60 * 1000;

const relativeTimeFormat = new Intl.RelativeTimeFormat(undefined, {
  numeric: "auto",
});

function startOfDay(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

export function formatRelativeDate(date: Date, now: Date = new Date()): string {
  const daysAgo = Math.max(
    0,
    Math.round((startOfDay(now) - startOfDay(date)) / MS_PER_DAY),
  );

  if (daysAgo < 7) {
    return relativeTimeFormat.format(-daysAgo, "day");
  }
  if (daysAgo < 30) {
    return relativeTimeFormat.format(-Math.floor(daysAgo / 7), "week");
  }
  if (daysAgo < 365) {
    return relativeTimeFormat.format(-Math.floor(daysAgo / 30), "month");
  }
  return relativeTimeFormat.format(-Math.floor(daysAgo / 365), "year");
}
