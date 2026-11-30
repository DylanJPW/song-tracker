import * as v from "valibot";

const STORAGE_KEY = "songtracker.searchHistory.v1";
export const MAX_ENTRIES = 10;

const history = v.array(v.string());

function save(entries: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage may be full or disabled; history is optional, so carry on.
  }
}

export function clear(): string[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be disabled; there's nothing to clear, so carry on.
  }
  return [];
}

export function list(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed = v.safeParse(history, JSON.parse(raw));
    return parsed.success ? parsed.output : [];
  } catch {
    return [];
  }
}

export function add(query: string): string[] {
  const trimmed = query.trim();
  if (trimmed === "") return list();

  const withoutDuplicate = list().filter(
    (entry) => entry.toLowerCase() !== trimmed.toLowerCase(),
  );
  const next = [trimmed, ...withoutDuplicate].slice(0, MAX_ENTRIES);
  save(next);
  return next;
}
