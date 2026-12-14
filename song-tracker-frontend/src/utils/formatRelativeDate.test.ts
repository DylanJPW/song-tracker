import { describe, expect, it } from "vitest";
import { formatRelativeDate } from "./formatRelativeDate";

const NOW = new Date(2026, 5, 10, 8, 0); // Wed 10 June 2026, 08:00

function daysBefore(days: number): Date {
  const date = new Date(2026, 5, 10, 12, 0);
  date.setDate(date.getDate() - days);
  return date;
}

describe("formatRelativeDate", () => {
  it("says today for earlier the same day", () => {
    expect(formatRelativeDate(new Date(2026, 5, 10, 0, 5), NOW)).toBe("today");
  });

  it("compares calendar days, so 11pm last night is yesterday at 8am", () => {
    expect(formatRelativeDate(new Date(2026, 5, 9, 23, 0), NOW)).toBe(
      "yesterday",
    );
  });

  it("says today for a date in the future, e.g. from clock skew", () => {
    expect(formatRelativeDate(new Date(2026, 5, 12, 9, 0), NOW)).toBe("today");
  });

  it.each([
    [2, "2 days ago"],
    [6, "6 days ago"],
  ])("counts days for under a week (%i days)", (days, expected) => {
    expect(formatRelativeDate(daysBefore(days), NOW)).toBe(expected);
  });

  it.each([
    [7, "last week"],
    [13, "last week"],
    [14, "2 weeks ago"],
    [29, "4 weeks ago"],
  ])("counts whole weeks for under a month (%i days)", (days, expected) => {
    expect(formatRelativeDate(daysBefore(days), NOW)).toBe(expected);
  });

  it.each([
    [30, "last month"],
    [59, "last month"],
    [60, "2 months ago"],
  ])("counts 30-day months for under a year (%i days)", (days, expected) => {
    expect(formatRelativeDate(daysBefore(days), NOW)).toBe(expected);
  });

  it.each([
    [365, "last year"],
    [800, "2 years ago"],
  ])("counts years after that (%i days)", (days, expected) => {
    expect(formatRelativeDate(daysBefore(days), NOW)).toBe(expected);
  });

  it.each([
    ["spring", new Date(2026, 2, 28, 12, 0), new Date(2026, 2, 30, 12, 0)],
    ["autumn", new Date(2026, 9, 24, 12, 0), new Date(2026, 9, 26, 12, 0)],
  ])(
    "still counts two days across the %s clock change",
    (_season, date, now) => {
      expect(formatRelativeDate(date, now)).toBe("2 days ago");
    },
  );
});
