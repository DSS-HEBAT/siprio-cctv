import definitions from '../datasets/kriteria.json';
import candidates from '../datasets/kandidat.json';
import type { Candidate, Criterion, Workspace } from './types';
import { scenario } from './scenario';
import { pairList, scale, key } from './pairwise';

export const demoWeightSource = 'Simulasi Flat AHP · rasio prioritas contoh 6:3:4:2:2:1:1:1, dibulatkan ke skala Saaty terdekat';

/**
 * Membagi prioritas contoh untuk tiap pasangan kriteria, lalu memilih nilai skala Saaty yang
 * paling dekat secara rasio.
 *
 * Input: cs (daftar kriteria untuk simulasi).
 * Output: Peta perbandingan dengan rasio prioritas dibulatkan ke skala Saaty terdekat, atau objek kosong jika ada ID tanpa prioritas contoh.
 */
export function demoPairs(cs: Criterion[]) {
  const priorities: Record<string, number> = { C1: 6, C2: 3, C3: 4, C4: 2, C5: 2, C6: 1, C7: 1, C8: 1 };
  if (cs.some(c => !priorities[c.id]))
    return {};
  return Object.fromEntries(pairList(cs).map(([a, b]) => {
    const r = priorities[a.id] / priorities[b.id], v = scale.reduce((best, x) => Math.abs(Math.log(x / r)) < Math.abs(Math.log(best / r)) - 1e-12 ? x : best, 1);
    return [key(a.id, b.id), v];
  }));
}

/**
 * Memuat data referensi untuk membuat skenario utama dengan lima lokasi pertama dan skenario
 * perluasan dengan seluruh lokasi.
 *
 * Input: Tanpa argumen.
 * Output: Workspace dari dataset referensi dengan dua skenario berisi perbandingan simulasi.
 */
export function initial(): Workspace {
  const criteria: Criterion[] = definitions.map(c => ({
    id: c.kode, name: c.nama, kind: 'benefit', unit: c.satuan,
    definition: c.nama + ': ' + c.sumber_data,
    ordinal: c.skala === 'ordinal', min: c.skala === 'ordinal' ? 1 : 0,
    max: c.skala === 'ordinal' ? 5 : null, source: 'kriteria.json · simulasi'
  }));
  const locations: Candidate[] = candidates.map(a => ({ ...a, group: a.group as Candidate['group'], scores: { ...a.scores } }));

  /**
   * Menambahkan penilaian pasangan simulasi dan keterangan sumber bobot ke skenario yang baru
   * dibuat.
   *
   * Input: name dan id (nama dan ID skenario), ls (daftar lokasi).
   * Output: Skenario simulasi yang memakai kriteria dan bobot contoh.
   */
  const make = (name: string, id: string, ls: Candidate[]) => ({
    ...scenario(name, id, ls, criteria), pairs: demoPairs(criteria), weightSource: demoWeightSource
  });
  return { version: 50, locations, criteria, scenarios: [
    make('Use case utama · simulasi', 'utama', locations.slice(0, 5)),
    make('Use case diperluas · referensi', 'luas', locations)
  ], active: 'utama', nextA: 14, nextC: 9 };
}
