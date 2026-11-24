import type { Criterion } from './types';
export const scale = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
export const key = (a: string, b: string) => `${a}:${b}`;
export function pairList(cs: Criterion[]) {
  return cs.flatMap((a, i) => cs.slice(i + 1).map(b => [a, b] as const));
}

/** Read a reciprocal matrix entry, including incomplete judgments. */
export function reciprocalEntry(criteria: Criterion[], pairs: Record<string, number>, i: number, j: number): number | null {
  if (i === j) return 1;
  const stored = pairs[key(criteria[Math.min(i, j)].id, criteria[Math.max(i, j)].id)];
  if (!scale.includes(stored)) return null;
  return i < j ? stored : 1 / stored;
}
