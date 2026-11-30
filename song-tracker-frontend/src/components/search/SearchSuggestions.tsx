import type { FocusEvent } from "react";
import { FiClock, FiSearch } from "react-icons/fi";
import { Link } from "react-router";
import type { SpotifySong } from "@/api/schemas/SongSchema";
import { MAX_SUGGESTIONS } from "@/components/search/consts";

interface HistorySuggestionProps {
  history: string[];
  handleSuggestionClick: (s: string) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
}

function HistorySuggestion({
  history,
  handleSuggestionClick,
  onBlur,
}: HistorySuggestionProps) {
  return (
    <ul className="max-h-96 overflow-y-auto py-1">
      {history.map((s) => (
        <li key={s}>
          <button
            className="flex w-full cursor-pointer items-center gap-x-3 px-4 py-2.5 text-left text-sm hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
            onBlur={onBlur}
            onClick={() => handleSuggestionClick(s)}
            onMouseDown={(e) => e.preventDefault()}
            type="button"
          >
            <FiClock
              aria-hidden={true}
              className="size-4 shrink-0 text-muted"
            />
            <span className="truncate">{s}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

interface PredictionSuggestionProps {
  predictions: SpotifySong[] | undefined;
  handleSuggestionClick: (s: string) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
}

function PredictionSuggestion({
  predictions = [],
  handleSuggestionClick,
  onBlur,
}: PredictionSuggestionProps) {
  return (
    <ul className="max-h-96 overflow-y-auto py-1">
      {predictions.slice(0, MAX_SUGGESTIONS).map((s) => (
        <li key={s.spotifyId}>
          <Link
            className="flex items-center gap-x-3 px-4 py-2.5 text-sm hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
            onBlur={onBlur}
            onClick={() => handleSuggestionClick(s.title)}
            onMouseDown={(e) => e.preventDefault()}
            to={`/songs/${s.spotifyId}`}
          >
            <FiSearch
              aria-hidden={true}
              className="size-4 shrink-0 text-muted"
            />
            <span className="truncate">{s.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

interface SearchSuggestionsProps {
  showHistory: boolean;
  history: string[];
  predictions: SpotifySong[] | undefined;
  handleSuggestionClick: (s: string) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
}

export function SearchSuggestions({
  showHistory,
  history = [],
  predictions = [],
  handleSuggestionClick,
  onBlur,
}: SearchSuggestionsProps) {
  const isEmpty = showHistory ? history.length === 0 : predictions.length === 0;

  if (isEmpty) {
    return null;
  }

  return (
    <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-lg border border-line bg-raised shadow-lg shadow-black/40">
      {showHistory ? (
        <HistorySuggestion
          handleSuggestionClick={handleSuggestionClick}
          history={history}
          onBlur={onBlur}
        />
      ) : (
        <PredictionSuggestion
          handleSuggestionClick={handleSuggestionClick}
          onBlur={onBlur}
          predictions={predictions}
        />
      )}
    </div>
  );
}
