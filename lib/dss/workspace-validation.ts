import type { Candidate, Criterion, Scenario, Workspace } from './types';
import { scale } from './pairwise';
import references from '../datasets/kandidat.json';
import { readCoordinates, validCoordinates } from '../spatial/coordinates';
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const optional = (v: unknown) => v === null || finite(v);
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown) => typeof v === 'string';
const recordNums = (v: unknown, nullable: boolean) => obj(v) && Object.values(v).every(n => finite(n) || (nullable && n === null));
function candidate(v: unknown): v is Candidate {
  return obj(v) && typeof v.id === 'string' && /^A[1-9]\d*$/.test(v.id) && ['Utama', 'Cadangan', 'Custom'].includes(v.group as string) && [v.name, v.address, v.notes].every(text) && recordNums(v.scores, true) && validCoordinates(v.latitude, v.longitude) && (v.source === undefined || text(v.source));
}
function criterion(v: unknown): v is Criterion {
  return obj(v) && typeof v.id === 'string' && /^C[1-9]\d*$/.test(v.id) && [v.name, v.unit, v.definition].every(text) && [null, 'benefit', 'cost'].includes(v.kind as null | 'benefit' | 'cost') && optional(v.min) && optional(v.max) && (v.ordinal === undefined || typeof v.ordinal === "boolean") && (v.source === undefined || text(v.source));
}
function unique<T extends {
  id: string;
}>(a: T[]) {
  return new Set(a.map(x => x.id)).size === a.length;
}
function scenarioValid(v: unknown): v is Scenario {
  return obj(v) && text(v.id) && text(v.name) && text(v.updated) && Array.isArray(v.locations) && v.locations.every(candidate) && unique(v.locations) && Array.isArray(v.criteria) && v.criteria.every(criterion) && unique(v.criteria) && v.criteria.length >= 2 && v.criteria.length <= 15 && recordNums(v.pairs, false) && Object.values(v.pairs as Record<string, number>).every(x => scale.includes(x)) && recordNums(v.scores, true) && (v.weightSource === undefined || text(v.weightSource)) && v.mode === undefined && v.judgments === undefined;
}
export function isWorkspace(v: unknown): v is Workspace {
  return obj(v) && v.version === 50 && Array.isArray(v.locations) && v.locations.every(candidate) && unique(v.locations) && Array.isArray(v.criteria) && v.criteria.every(criterion) && unique(v.criteria) && Array.isArray(v.scenarios) && v.scenarios.every(scenarioValid) && unique(v.scenarios) && v.scenarios.some(s => s.id === v.active) && finite(v.nextA) && Number.isSafeInteger(v.nextA) && v.nextA > Math.max(0, ...v.locations.map(a => Number(a.id.slice(1)))) && finite(v.nextC) && Number.isSafeInteger(v.nextC) && v.nextC > Math.max(0, ...v.criteria.map(c => Number(c.id.slice(1))));
}

/** Load core data and optional map coordinates from the current or renumbered legacy schema. */
export function readWorkspace(input: unknown): Workspace | null {
  if (!obj(input) || !(input.version === 50 || (input.version === 31 && input.schema36 === true))) return null;
  // Validate before projection. Extra properties are never copied into the current model.
  const w = { ...input, version: 50 };
  if (!isWorkspace(w)) return null;
  const pickCandidate = (a: Candidate): Candidate => {
    const { id, name, group, address, notes, scores, source } = a;
    // Older workspaces lack these fields. Restore only exact reference identities.
    const reference = references.find(x => x.id === id && x.name === name && x.address === address);
    const legacy = a as Candidate & { lat?: unknown; lng?: unknown };
    const coords = a.latitude !== undefined || a.longitude !== undefined
      ? readCoordinates(a.latitude, a.longitude)
      : readCoordinates(legacy.lat, legacy.lng) ?? (reference ? readCoordinates(reference.latitude, reference.longitude) : null);
    return { id, name, group, address, notes, scores: { ...scores }, source,
      latitude: coords?.latitude ?? null, longitude: coords?.longitude ?? null };
  };
  const pickCriterion = ({ id, name, kind, unit, definition, min, max, ordinal, source }: Criterion): Criterion => ({ id, name, kind, unit, definition, min, max, ordinal, source });
  return { version: 50, locations: w.locations.map(pickCandidate), criteria: w.criteria.map(pickCriterion),
    scenarios: w.scenarios.map(({ id, name, locations, criteria, pairs, scores, updated, weightSource }) => ({ id, name, locations: locations.map(pickCandidate), criteria: criteria.map(pickCriterion), pairs: { ...pairs }, scores: { ...scores }, updated, weightSource })),
    active: w.active, nextA: w.nextA, nextC: w.nextC };
}
