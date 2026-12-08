import type { Candidate, Criterion, Scenario } from './types';
import { key } from './pairwise';
/**
 * Menyiapkan data awal untuk kandidat baru sebelum profil dan skornya diisi.
 *
 * Input: id (ID kandidat), group (opsional, default Custom).
 * Output: Kandidat baru dengan koordinat null dan skor kosong.
 */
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
/**
 * Menyiapkan data awal untuk kriteria baru sebelum definisi dan aturan skornya diisi.
 *
 * Input: id (ID kriteria).
 * Output: Kriteria baru dengan jenis dan batas skor yang belum ditentukan.
 */
export const emptyCriterion = (id: string): Criterion => ({ id, name: '', kind: null, unit: '', definition: '', min: null, max: null });
/**
 * Membuat salinan data lokasi dan kriteria untuk skenario baru, lalu menyusun skor berdasarkan
 * pasangan ID lokasi dan kriteria.
 *
 * Input: name dan id (nama dan ID skenario), locations (lokasi), criteria (kriteria).
 * Output: Skenario dengan salinan lokasi dan kriteria. Skor awal berasal dari kandidat atau bernilai null.
 */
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
