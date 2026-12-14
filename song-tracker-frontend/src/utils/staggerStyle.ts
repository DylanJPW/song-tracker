import type { CSSProperties } from "react";

const STAGGER_MS = 75;

export function staggerStyle(index: number): CSSProperties {
  return { animationDelay: `${index * STAGGER_MS}ms` };
}
