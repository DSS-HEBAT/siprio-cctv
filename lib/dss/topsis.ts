import type { Criterion, Scenario } from './types';
import { readiness } from './validation';
import { key } from './pairwise';

/**
 * Tahap 01. Mengambil skor setiap kombinasi lokasi dan kriteria dari peta skor skenario.
 *
 * Input: scenario (skenario dengan skor yang siap dihitung).
 * Output: Matriks skor dengan baris per lokasi dan kolom per kriteria.
 */
function buildDecisionMatrix(scenario: Scenario) {
  return scenario.locations.map(alternative => scenario.criteria.map(criterion =>
    scenario.scores[key(alternative.id, criterion.id)] as number));
}

/**
 * Tahap 02. Membagi skor pada setiap kolom dengan akar jumlah kuadrat skor di kolom tersebut.
 *
 * Input: matrix (matriks skor), criteria (daftar kriteria sesuai urutan kolom).
 * Output: Norma Euclidean tiap kolom dan matriks hasil normalisasi. Kolom yang seluruh skornya nol tetap bernilai nol.
 */
function normalizeMatrix(matrix: number[][], criteria: Criterion[]) {
  const denominators = criteria.map((_, j) => Math.hypot(...matrix.map(row => row[j])));
  const normalized = matrix.map(row => row.map((entry, j) =>
    denominators[j] === 0 ? 0 : entry / denominators[j]));
  return { denominators, normalized };
}

/**
 * Tahap 03. Menerapkan tingkat kepentingan setiap kriteria pada skor yang sudah dinormalisasi.
 *
 * Input: normalized (matriks ternormalisasi), weights (bobot AHP sesuai urutan kolom).
 * Output: Matriks dengan setiap kolom dikalikan bobot kriterianya.
 */
function weightMatrix(normalized: number[][], weights: number[]) {
  return normalized.map(row => row.map((entry, j) => entry * weights[j]));
}

/**
 * Tahap 04. Menentukan nilai ideal tiap kriteria dengan mempertimbangkan apakah jenisnya
 * benefit atau cost.
 *
 * Input: weighted (matriks terbobot), criteria (daftar kriteria beserta jenisnya).
 * Output: Vektor ideal terbaik dan terburuk. Ideal terbaik memakai maksimum untuk benefit dan minimum untuk cost.
 */
function findIdealSolutions(weighted: number[][], criteria: Criterion[]) {
  const best = criteria.map((criterion, j) =>
    (criterion.kind === 'benefit' ? Math.max : Math.min)(...weighted.map(row => row[j])));
  const worst = criteria.map((criterion, j) =>
    (criterion.kind === 'benefit' ? Math.min : Math.max)(...weighted.map(row => row[j])));
  return { best, worst };
}

/**
 * Tahap 05. Mengukur seberapa jauh satu lokasi dari kedua solusi ideal berdasarkan seluruh
 * kriteria.
 *
 * Input: row (skor terbobot satu lokasi), best dan worst (vektor ideal).
 * Output: Jarak Euclidean ke ideal terbaik dan terburuk.
 */
function calculateDistances(row: number[], best: number[], worst: number[]) {
  return {
    positive: Math.hypot(...row.map((entry, j) => entry - best[j])),
    negative: Math.hypot(...row.map((entry, j) => entry - worst[j]))
  };
}

/**
 * Tahap 06. Menghitung kedekatan relatif ke solusi ideal terbaik dengan membagi jarak ke ideal
 * terburuk dengan jumlah kedua jarak.
 *
 * Input: positive dan negative (jarak ke ideal terbaik dan terburuk).
 * Output: Skor preferensi, atau 0,5 jika kedua jarak nol.
 */
function calculatePreference(positive: number, negative: number) {
  return positive + negative === 0 ? .5 : negative / (positive + negative);
}

/**
 * Tahap 07. Mengurutkan lokasi dari skor preferensi tertinggi. Jika skornya sama persis,
 * urutan ditentukan oleh ID lokasi.
 *
 * Input: scenario (daftar lokasi), weighted (matriks terbobot), best dan worst (vektor ideal).
 * Output: Daftar lokasi dengan peringkat dan status pembeda. Skor yang berbeda kurang dari 1e-10 berbagi peringkat sesuai posisi skor pertama yang cocok.
 */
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

/**
 * Memastikan skenario siap dan bobot AHP valid sebelum menjalankan normalisasi, pembobotan,
 * dan pemeringkatan.
 *
 * Input: scenario (skenario yang dinilai), status (hasil readiness untuk skenario tersebut).
 * Output: Matriks antara dan peringkat TOPSIS, atau null jika skenario belum siap atau bobot AHP tidak valid.
 */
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

/**
 * Memakai satu hasil pemeriksaan kesiapan untuk status skenario dan perhitungan TOPSIS.
 *
 * Input: scenario (skenario yang dinilai).
 * Output: Status kesiapan beserta hasil AHP, dan hasil TOPSIS yang bernilai null jika belum bisa dihitung.
 */
export function analyzeScenario(scenario: Scenario) {
  const status = readiness(scenario);
  return { status, ranking: calculateTopsis(scenario, status) };
}

/**
 * Menyediakan hasil pemeringkatan TOPSIS untuk pemanggil yang hanya memerlukan peringkat dan
 * rincian perhitungan.
 *
 * Input: scenario (skenario yang dinilai).
 * Output: Hasil TOPSIS, atau null jika TOPSIS belum bisa dihitung.
 */
export function topsis(scenario: Scenario) {
  return analyzeScenario(scenario).ranking;
}

export type TopsisResult = NonNullable<ReturnType<typeof topsis>>;
