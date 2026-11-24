import type { Criterion } from './types';
import { reciprocalEntry } from './pairwise';

const RI = [0, 0, 0, .58, .90, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49, 1.51, 1.48, 1.56, 1.57, 1.59];
const MAX_ITERATIONS = 1000;
const TOLERANCE = 1e-12;

type Iteration = {
  input: number[];
  product: number[];
  sum: number;
  output: number[];
  error: number;
};

function multiplyMatrixVector(matrix: number[][], weights: number[]) {
  return matrix.map(row => row.reduce((sum, entry, j) => sum + entry * weights[j], 0));
}

// 01–02. Validate independent judgments and construct the reciprocal matrix.
function buildReciprocalMatrix(criteria: Criterion[], pairs: Record<string, number>) {
  const n = criteria.length;
  if (n < 1 || n > 15) return null;
  const matrix: number[][] = [];
  for (let i = 0; i < n; i++) {
    const row: number[] = [];
    for (let j = 0; j < n; j++) {
      const entry = reciprocalEntry(criteria, pairs, i, j);
      if (entry === null) return null;
      row.push(entry);
    }
    matrix.push(row);
  }
  return matrix;
}

// 03. Normalize A × w repeatedly until the weights converge.
function powerIteration(matrix: number[][]) {
  const n = matrix.length;
  let weights = Array(n).fill(1 / n) as number[];
  const iterations: Iteration[] = [];
  if (n === 1) return { weights, iterations };
  for (let step = 0; step < MAX_ITERATIONS; step++) {
    const product = multiplyMatrixVector(matrix, weights);
    const sum = product.reduce((total, entry) => total + entry, 0);
    const output = product.map(entry => entry / sum);
    const error = Math.max(...output.map((entry, j) => Math.abs(entry - weights[j])));
    iterations.push({ input: weights, product, sum, output, error });
    weights = output;
    if (error < TOLERANCE) return { weights, iterations };
  }
  return null;
}

// 04. Calculate lambda max from the mean of component-wise eigenvalue ratios.
function calculateLambda(matrix: number[][], weights: number[]) {
  const aw = multiplyMatrixVector(matrix, weights);
  const ratios = aw.map((entry, i) => entry / weights[i]);
  const lambda = ratios.reduce((sum, ratio) => sum + ratio, 0) / matrix.length;
  return { aw, ratios, lambda };
}

// 05. Compare CR with Saaty's 10% consistency threshold.
function checkConsistency(lambda: number, n: number) {
  const ci = n === 1 ? 0 : Math.max(0, (lambda - n) / (n - 1));
  const ri = RI[n];
  const cr = n <= 2 ? 0 : ci / ri;
  return { ci, ri, cr, consistent: cr <= .1 };
}

/** Flat AHP: return all intermediate values, preserving the public result contract. */
export function ahp(criteria: Criterion[], pairs: Record<string, number>) {
  const matrix = buildReciprocalMatrix(criteria, pairs);
  if (!matrix) return null;
  const eigen = powerIteration(matrix);
  if (!eigen) return null;
  const lambda = calculateLambda(matrix, eigen.weights);
  const consistency = checkConsistency(lambda.lambda, matrix.length);
  // 06. Return weights, iteration history and consistency for the calculation UI.
  return { matrix, ...eigen, ...lambda, ...consistency };
}

export type AhpResult = NonNullable<ReturnType<typeof ahp>>;
