import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type ChangeEvent,
  type FocusEvent,
  type SubmitEvent,
  useRef,
  useState,
} from "react";
import type { SetURLSearchParams } from "react-router";
import { getSearchResults } from "@/api/songs";
import {
  DEBOUNCE_MS,
  FIVE_MINUTES,
  MAX_SUGGESTIONS,
  MIN_QUERY_LENGTH,
} from "@/components/search/consts";
import { SearchSuggestions } from "@/components/search/SearchSuggestions";
import { add, list } from "@/utils/searchHistory";
import { useDebouncedValue } from "@/utils/useDebouncedValue";

interface SearchBarProps {
  defaultValue: string;
  setSearchParams: SetURLSearchParams;
}

export function SearchBar({ defaultValue, setSearchParams }: SearchBarProps) {
  const [input, setInput] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const showHistory = input.trim().length === 0;

  const history = list()
    .filter((s) => s.toLowerCase().includes(input.toLowerCase()))
    .slice(0, MAX_SUGGESTIONS);

  const [showSuggestions, setShowSuggestions] = useState(false);

  const debouncedInput = useDebouncedValue(input.trim(), DEBOUNCE_MS);
  const isSearchable = debouncedInput.length >= MIN_QUERY_LENGTH;

  const { data: predictions } = useQuery({
    enabled: showSuggestions && isSearchable,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => getSearchResults(debouncedInput, signal),
    queryKey: ["songSearch", debouncedInput],
    staleTime: FIVE_MINUTES,
  });

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSearchParams({ q: input.trim() });
    add(input);
    setShowSuggestions(false);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    const trimmedLength = value.trim().length;

    setInput(value);
    setShowSuggestions(
      trimmedLength === 0 || trimmedLength >= MIN_QUERY_LENGTH,
    );
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!containerRef.current?.contains(event.relatedTarget)) {
      setShowSuggestions(false);
    }
  }

  function handleSuggestionClick(suggestion: string) {
    inputRef.current?.focus();
    setSearchParams({ q: suggestion });
    setInput(suggestion);
    setShowSuggestions(false);
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      <form onSubmit={handleSubmit}>
        <input
          className="h-11 w-full rounded-lg border border-line bg-surface px-4 text-base text-content placeholder:text-muted focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent"
          onBlur={handleBlur}
          onChange={handleChange}
          onClick={() => setShowSuggestions(true)}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Song, album, or artist"
          ref={inputRef}
          type="search"
          value={input}
        />
      </form>
      {showSuggestions && (
        <SearchSuggestions
          handleSuggestionClick={handleSuggestionClick}
          history={history}
          onBlur={handleBlur}
          predictions={predictions}
          showHistory={showHistory}
        />
      )}
    </div>
  );
}
