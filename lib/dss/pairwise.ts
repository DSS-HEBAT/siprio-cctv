import type { Criterion } from './types';
export const scale = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/**
 * Menggabungkan dua ID dengan pemisah titik dua untuk menyimpan penilaian atau skor.
 *
 * Input: a dan b (dua ID dalam urutan penyimpanan).
 * Output: Kunci berbentuk a:b, misalnya C1:C2 atau A1:C2.
 */
export const key = (a: string, b: string) => `${a}:${b}`;
/**
 * Membuat satu pasangan untuk tiap dua kriteria dengan memasangkan setiap kriteria hanya
 * dengan kriteria setelahnya.
 *
 * Input: cs (daftar kriteria).
 * Output: Daftar pasangan unik yang mengikuti urutan kriteria.
 */
export function pairList(cs: Criterion[]) {
  return cs.flatMap((a, i) => cs.slice(i + 1).map(b => [a, b] as const));
}

/**
 * Membaca nilai pasangan sesuai urutan kriteria, lalu membalik nilainya jika posisi baris dan
 * kolom tertukar.
 *
 * Input: criteria (daftar kriteria), pairs (nilai pasangan), i dan j (indeks baris dan kolom).
 * Output: 1 pada diagonal, nilai pasangan di segitiga atas, kebalikannya di segitiga bawah, atau null jika penilaian kosong atau di luar skala.
 */
export function reciprocalEntry(criteria: Criterion[], pairs: Record<string, number>, i: number, j: number): number | null {
  if (i === j) return 1;
  const stored = pairs[key(criteria[Math.min(i, j)].id, criteria[Math.max(i, j)].id)];
  if (!scale.includes(stored)) return null;
  return i < j ? stored : 1 / stored;
}
