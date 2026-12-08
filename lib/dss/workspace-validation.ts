import type { Candidate, Criterion, Scenario, Workspace } from './types';
import { scale } from './pairwise';
import references from '../datasets/kandidat.json';
import { readCoordinates, validCoordinates } from '../spatial/coordinates';
/**
 * Memastikan nilai bertipe number dan dapat dipakai sebagai angka berhingga.
 *
 * Input: v (nilai yang belum diketahui tipenya).
 * Output: true jika v berupa angka berhingga.
 */
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/**
 * Memvalidasi field numerik yang boleh sengaja dikosongkan dengan null.
 *
 * Input: v (nilai numerik opsional yang akan diperiksa).
 * Output: true jika v bernilai null atau berupa angka berhingga.
 */
const optional = (v: unknown) => v === null || finite(v);
/**
 * Memastikan data bisa diperiksa sebagai objek dengan properti bernama.
 *
 * Input: v (nilai yang belum diketahui tipenya).
 * Output: true jika v berupa objek selain null dan array.
 */
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
/**
 * Memeriksa tipe field teks pada data tersimpan.
 *
 * Input: v (nilai yang belum diketahui tipenya).
 * Output: true jika v berupa string, termasuk string kosong.
 */
const text = (v: unknown) => typeof v === 'string';
/**
 * Memeriksa setiap nilai dalam peta skor atau perbandingan sesuai aturan null yang diberikan.
 *
 * Input: v (objek yang akan diperiksa), nullable (izin menerima nilai null).
 * Output: true jika semua nilai berupa angka berhingga atau null saat nullable aktif.
 */
const recordNums = (v: unknown, nullable: boolean) => obj(v) && Object.values(v).every(n => finite(n) || (nullable && n === null));
/**
 * Memeriksa format ID, field profil, peta skor, dan koordinat kandidat tersimpan.
 *
 * Input: v (data kandidat mentah).
 * Output: true jika struktur kandidat valid, termasuk ID, grup, skor, dan koordinat.
 */
function candidate(v: unknown): v is Candidate {
  return obj(v) && typeof v.id === 'string' && /^A[1-9]\d*$/.test(v.id) && ['Utama', 'Cadangan', 'Custom'].includes(v.group as string) && [v.name, v.address, v.notes].every(text) && recordNums(v.scores, true) && validCoordinates(v.latitude, v.longitude) && (v.source === undefined || text(v.source));
}
/**
 * Memeriksa format ID, jenis kriteria, field deskripsi, dan tipe batas skor.
 *
 * Input: v (data kriteria mentah).
 * Output: true jika struktur kriteria valid, termasuk ID, jenis, dan tipe nilai batas.
 */
function criterion(v: unknown): v is Criterion {
  return obj(v) && typeof v.id === 'string' && /^C[1-9]\d*$/.test(v.id) && [v.name, v.unit, v.definition].every(text) && [null, 'benefit', 'cost'].includes(v.kind as null | 'benefit' | 'cost') && optional(v.min) && optional(v.max) && (v.ordinal === undefined || typeof v.ordinal === "boolean") && (v.source === undefined || text(v.source));
}
/**
 * Membandingkan jumlah ID unik dengan jumlah item untuk mendeteksi ID ganda.
 *
 * Input: a (array item dengan ID).
 * Output: true jika semua ID berbeda.
 */
function unique<T extends {
  id: string;
}>(a: T[]) {
  return new Set(a.map(x => x.id)).size === a.length;
}
/**
 * Memeriksa bentuk data skenario tersimpan dan memastikan nilai perbandingan berasal dari
 * skala Saaty.
 *
 * Input: v (data skenario mentah).
 * Output: true jika struktur skenario valid, termasuk ID unik, jumlah kriteria, nilai skala Saaty, dan tipe skor.
 */
function scenarioValid(v: unknown): v is Scenario {
  return obj(v) && text(v.id) && text(v.name) && text(v.updated) && Array.isArray(v.locations) && v.locations.every(candidate) && unique(v.locations) && Array.isArray(v.criteria) && v.criteria.every(criterion) && unique(v.criteria) && v.criteria.length >= 2 && v.criteria.length <= 15 && recordNums(v.pairs, false) && Object.values(v.pairs as Record<string, number>).every(x => scale.includes(x)) && recordNums(v.scores, true) && (v.weightSource === undefined || text(v.weightSource)) && v.mode === undefined && v.judgments === undefined;
}
/**
 * Memeriksa struktur workspace dan memastikan penghitung ID berikutnya melebihi ID terbesar
 * yang sudah dipakai.
 *
 * Input: v (data workspace mentah).
 * Output: true jika skema versi 50 valid, termasuk skenario aktif dan penghitung ID kandidat serta kriteria.
 */
export function isWorkspace(v: unknown): v is Workspace {
  return obj(v) && v.version === 50 && Array.isArray(v.locations) && v.locations.every(candidate) && unique(v.locations) && Array.isArray(v.criteria) && v.criteria.every(criterion) && unique(v.criteria) && Array.isArray(v.scenarios) && v.scenarios.every(scenarioValid) && unique(v.scenarios) && v.scenarios.some(s => s.id === v.active) && finite(v.nextA) && Number.isSafeInteger(v.nextA) && v.nextA > Math.max(0, ...v.locations.map(a => Number(a.id.slice(1)))) && finite(v.nextC) && Number.isSafeInteger(v.nextC) && v.nextC > Math.max(0, ...v.criteria.map(c => Number(c.id.slice(1))));
}

/**
 * Menyamakan penanda versi lama dengan versi saat ini untuk validasi, lalu menyalin field yang
 * dikenali.
 *
 * Input: input (data mentah versi 50 atau versi 31 dengan penanda schema36).
 * Output: Workspace dengan field skema saat ini, atau null jika validasi gagal.
 */
export function readWorkspace(input: unknown): Workspace | null {
  if (!obj(input) || !(input.version === 50 || (input.version === 31 && input.schema36 === true))) return null;
  // Validate before projection. Extra properties are never copied into the current model.
  const w = { ...input, version: 50 };
  if (!isWorkspace(w)) return null;
  /**
   * Menyalin data kandidat dan memulihkan koordinat lama jika perlu. Data referensi dipakai
   * jika ID, nama, dan alamat cocok.
   *
   * Input: a (kandidat yang sudah lolos validasi).
   * Output: Salinan kandidat dengan koordinat dari field saat ini, field lama, atau referensi dengan identitas yang cocok.
   */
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
  /**
   * Memilih properti kriteria yang dikenali skema sebelum memasukkannya ke workspace hasil
   * baca.
   *
   * Input: Kriteria yang sudah lolos validasi.
   * Output: Salinan field kriteria yang dikenali skema workspace saat ini.
   */
  const pickCriterion = ({ id, name, kind, unit, definition, min, max, ordinal, source }: Criterion): Criterion => ({ id, name, kind, unit, definition, min, max, ordinal, source });
  return { version: 50, locations: w.locations.map(pickCandidate), criteria: w.criteria.map(pickCriterion),
    scenarios: w.scenarios.map(({ id, name, locations, criteria, pairs, scores, updated, weightSource }) => ({ id, name, locations: locations.map(pickCandidate), criteria: criteria.map(pickCriterion), pairs: { ...pairs }, scores: { ...scores }, updated, weightSource })),
    active: w.active, nextA: w.nextA, nextC: w.nextC };
}
