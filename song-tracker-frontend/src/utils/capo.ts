export const NO_CAPO_LABEL = "No capo needed";

export function needsCapo(capo: number | null): boolean {
  return capo !== null && capo !== 0;
}
