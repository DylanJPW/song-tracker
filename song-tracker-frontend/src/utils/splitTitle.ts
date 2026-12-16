const SEPARATOR = " - ";

export function splitTitle(title: string) {
  const index = title.indexOf(SEPARATOR);

  if (index <= 0) {
    return { name: title, detail: null };
  }

  return {
    name: title.slice(0, index),
    detail: title.slice(index + SEPARATOR.length),
  };
}
