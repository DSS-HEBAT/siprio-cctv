import type { Criterion, Scenario } from './types';
import { ahp } from './ahp';
import { key } from './pairwise';
export function validScore(v: number | null | undefined, c: Criterion): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && (!c.ordinal || Number.isInteger(v)) && (c.min === null || v >= c.min) && (c.max === null || v <= c.max);
}
export function readiness(s: Scenario) {
  const definitions = s.criteria.length >= 2 && s.criteria.length <= 15 && s.criteria.every(c => c.name.trim() && c.kind && c.definition.trim() && (c.min === null || c.max === null || c.min <= c.max));
  const locations = s.locations.length >= 2 && s.locations.every(a => a.name.trim());
  const a = ahp(s.criteria, s.pairs);
  const missing = s.locations.flatMap(l => s.criteria.filter(c => !validScore(s.scores[key(l.id, c.id)], c)).map(c => key(l.id, c.id)));
  return {
    definitions,
    locations,
    a,
    missing,
    ready: !!(definitions && locations && a?.consistent && missing.length === 0)
  };
}
