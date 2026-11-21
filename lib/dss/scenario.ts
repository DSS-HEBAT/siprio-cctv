import type { Candidate, Criterion, Scenario } from './types';
import { key } from './pairwise';
export const emptyCandidate = (id: string, group: Candidate['group'] = 'Custom'): Candidate => ({
  id,
  name: '',
  group,
  address: '',
  latitude: null,
  longitude: null,
  notes: '',
  scores: {}
});
export const emptyCriterion = (id: string): Criterion => ({ id, name: '', kind: null, unit: '', definition: '', min: null, max: null });
export function scenario(name: string, id: string, locations: Candidate[], criteria: Criterion[]): Scenario {
  return {
    id,
    name,
    locations: structuredClone(locations),
    criteria: structuredClone(criteria),
    pairs: {},
    scores: Object.fromEntries(locations.flatMap(a => criteria.map(c => [key(a.id, c.id), a.scores[c.id] ?? null]))),
    updated: new Date().toISOString(),
    weightSource: 'Penilaian pengguna · belum diisi'
  };
}
