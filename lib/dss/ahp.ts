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

/**
 * Menjumlahkan hasil kali elemen setiap baris dengan bobot pada kolom yang sama.
 *
 * Input: matrix (matriks perbandingan), weights (bobot sesuai urutan kolom).
 * Output: Vektor hasil perkalian A × w.
 */
function multiplyMatrixVector(matrix: number[][], weights: number[]) {
  return matrix.map(row => row.reduce((sum, entry, j) => sum + entry * weights[j], 0));
}

/**
 * Tahap 01–02. Mengisi diagonal dengan 1 dan membentuk sisi bawah matriks dari kebalikan
 * penilaian di sisi atas.
 *
 * Input: criteria (1–15 kriteria), pairs (nilai perbandingan tiap pasangan).
 * Output: Matriks resiprokal, atau null jika jumlah kriteria atau nilai pasangan tidak valid.
 */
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

/**
 * Tahap 03. Menormalkan hasil A × w berulang kali hingga perubahan bobot di bawah toleransi
 * atau batas iterasi tercapai.
 *
 * Input: matrix (matriks perbandingan resiprokal).
 * Output: Bobot hasil normalisasi berulang A × w dan riwayat iterasi, atau null jika gagal konvergen.
 */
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

/**
 * Tahap 04. Mengestimasi nilai eigen terbesar dari rata-rata rasio antara hasil A × w dan
 * bobot pada indeks yang sama.
 *
 * Input: matrix (matriks perbandingan), weights (bobot sesuai urutan kriteria).
 * Output: Vektor A × w, rasio per komponen, dan λ maks dari rata-rata rasio.
 */
function calculateLambda(matrix: number[][], weights: number[]) {
  const aw = multiplyMatrixVector(matrix, weights);
  const ratios = aw.map((entry, i) => entry / weights[i]);
  const lambda = ratios.reduce((sum, ratio) => sum + ratio, 0) / matrix.length;
  return { aw, ratios, lambda };
}

/**
 * Tahap 05. Membandingkan indeks konsistensi (CI) dengan indeks acak (RI) untuk memperoleh CR.
 * Untuk maksimal dua kriteria, CR bernilai 0.
 *
 * Input: lambda (λ maks), n (jumlah kriteria).
 * Output: CI, RI, CR, dan status konsisten jika CR ≤ 0,1.
 */
function checkConsistency(lambda: number, n: number) {
  const ci = n === 1 ? 0 : Math.max(0, (lambda - n) / (n - 1));
  const ri = RI[n];
  const cr = n <= 2 ? 0 : ci / ri;
  return { ci, ri, cr, consistent: cr <= .1 };
}

/**
 * Menjalankan AHP datar untuk menghitung prioritas kriteria dan menguji konsistensi penilaian.
 *
 * Input: criteria (daftar kriteria), pairs (nilai perbandingan tiap pasangan).
 * Output: Matriks, bobot, riwayat iterasi, dan hasil konsistensi AHP, atau null jika input tidak valid atau iterasi gagal konvergen.
 */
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
