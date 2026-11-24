import { ahp, type AhpResult } from './ahp';
import { key, pairList, scale } from './pairwise';
import type { Criterion } from './types';

export type RevisionSuggestion = {
  pair: string;
  left: string;
  right: string;
  current: number;
  suggested: number;
  cr: number;
};

/** Test valid Saaty replacements independently, retaining only genuine CR improvements. */
export function suggestRevisions(criteria: Criterion[], pairs: Record<string, number>, result: AhpResult | null): RevisionSuggestion[] {
  if (!result || result.consistent) return [];
  const suggestions: RevisionSuggestion[] = [];
  for (const [left, right] of pairList(criteria)) {
    const pair = key(left.id, right.id);
    const current = pairs[pair];
    let best: RevisionSuggestion | null = null;
    for (const suggested of scale) {
      if (suggested === current) continue;
      const trial = ahp(criteria, { ...pairs, [pair]: suggested });
      if (!trial || trial.cr >= result.cr - 1e-10) continue;
      if (!best || trial.cr < best.cr - 1e-10 ||
        (Math.abs(trial.cr - best.cr) <= 1e-10 && Math.abs(Math.log(suggested / current)) < Math.abs(Math.log(best.suggested / current)))) {
        best = { pair, left: left.id, right: right.id, current, suggested, cr: trial.cr };
      }
    }
    if (best) suggestions.push(best);
  }
  return suggestions.sort((a, b) => a.cr - b.cr).slice(0, 3);
}
