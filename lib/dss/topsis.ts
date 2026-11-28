import type { Criterion, Scenario } from './types';
import { readiness } from './validation';
import { key } from './pairwise';

// 01. One row per alternative and one column per criterion.
function buildDecisionMatrix(scenario: Scenario) {
  return scenario.locations.map(alternative => scenario.criteria.map(criterion =>
    scenario.scores[key(alternative.id, criterion.id)] as number));
}

// 02. Vector normalization; an all-zero column contributes zero.
function normalizeMatrix(matrix: number[][], criteria: Criterion[]) {
  const denominators = criteria.map((_, j) => Math.hypot(...matrix.map(row => row[j])));
  const normalized = matrix.map(row => row.map((entry, j) =>
    denominators[j] === 0 ? 0 : entry / denominators[j]));
  return { denominators, normalized };
}

// 03. Apply the AHP weight of each criterion.
function weightMatrix(normalized: number[][], weights: number[]) {
  return normalized.map(row => row.map((entry, j) => entry * weights[j]));
}

// 04. Benefit criteria maximize positive ideals; cost criteria minimize them.
function findIdealSolutions(weighted: number[][], criteria: Criterion[]) {
  const best = criteria.map((criterion, j) =>
    (criterion.kind === 'benefit' ? Math.max : Math.min)(...weighted.map(row => row[j])));
  const worst = criteria.map((criterion, j) =>
    (criterion.kind === 'benefit' ? Math.min : Math.max)(...weighted.map(row => row[j])));
  return { best, worst };
}

// 05. Euclidean distances to the positive and negative ideals.
function calculateDistances(row: number[], best: number[], worst: number[]) {
  return {
    positive: Math.hypot(...row.map((entry, j) => entry - best[j])),
    negative: Math.hypot(...row.map((entry, j) => entry - worst[j]))
  };
}

// 06. Relative closeness; neutral score when both distances vanish.
function calculatePreference(positive: number, negative: number) {
  return positive + negative === 0 ? .5 : negative / (positive + negative);
}

// 07. Descending score with the original deterministic tie rule.
function rankAlternatives(scenario: Scenario, weighted: number[][], best: number[], worst: number[]) {
  const results = scenario.locations.map((alternative, i) => {
    const distances = calculateDistances(weighted[i], best, worst);
    return { ...alternative, ...distances, score: calculatePreference(distances.positive, distances.negative) };
  }).sort((left, right) => right.score - left.score || left.id.localeCompare(right.id, undefined, { numeric: true }));
  return {
    discriminating: results.some(row => row.positive + row.negative > 1e-12),
    rows: results.map(row => ({ ...row, rank: results.findIndex(other => Math.abs(other.score - row.score) < 1e-10) + 1 }))
  };
}

/** Classical TOPSIS: validate once, then return every intermediate matrix. */
function calculateTopsis(scenario: Scenario, status: ReturnType<typeof readiness>) {
  if (!status.ready || !status.a) return null;
  const weights = status.a.weights;
  if (weights.length !== scenario.criteria.length || weights.some(weight => !Number.isFinite(weight) || weight < 0)
    || Math.abs(weights.reduce((sum, weight) => sum + weight, 0) - 1) > 1e-8) return null;

  const raw = buildDecisionMatrix(scenario);
  const { denominators: denom, normalized } = normalizeMatrix(raw, scenario.criteria);
  const weighted = weightMatrix(normalized, weights);
  const { best, worst } = findIdealSolutions(weighted, scenario.criteria);
  const ranking = rankAlternatives(scenario, weighted, best, worst);
  return { raw, normalized, weighted, best, worst, denom, ...ranking };
}

/** Compute validation, AHP and TOPSIS together for a single scenario snapshot. */
export function analyzeScenario(scenario: Scenario) {
  const status = readiness(scenario);
  return { status, ranking: calculateTopsis(scenario, status) };
}

/** Standalone entry point for numerical tests or independent consumers. */
export function topsis(scenario: Scenario) {
  return analyzeScenario(scenario).ranking;
}

export type TopsisResult = NonNullable<ReturnType<typeof topsis>>;
