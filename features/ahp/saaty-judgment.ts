/** UI representation of a Saaty judgment. The engine stores a left/right ratio. */
export type Direction = 'left' | 'right' | 'equal';
export function judgmentDirection(value: number | undefined): Direction | null {
  return value === undefined ? null : value === 1 ? 'equal' : value > 1 ? 'left' : 'right';
}
export function judgmentValue(direction: Direction, intensity: number): number {
  if (direction === 'equal') return 1;
  return direction === 'left' ? intensity : 1 / intensity;
}
export const saatyLevels = [
  { value: 1, label: 'Sama penting', explanation: 'Kedua kriteria memberi kontribusi yang setara.' },
  { value: 2, label: 'Antara 1 dan 3', explanation: 'Sedikit di atas setara.' },
  { value: 3, label: 'Moderat lebih penting', explanation: 'Penilaian dan pengalaman sedikit lebih mendukung satu kriteria.' },
  { value: 4, label: 'Antara 3 dan 5', explanation: 'Di antara moderat dan kuat.' },
  { value: 5, label: 'Kuat lebih penting', explanation: 'Penilaian dan pengalaman jelas lebih mendukung satu kriteria.' },
  { value: 6, label: 'Antara 5 dan 7', explanation: 'Di antara kuat dan sangat kuat.' },
  { value: 7, label: 'Sangat kuat lebih penting', explanation: 'Satu kriteria sangat dominan dan didukung pengalaman.' },
  { value: 8, label: 'Antara 7 dan 9', explanation: 'Di antara sangat kuat dan ekstrem.' },
  { value: 9, label: 'Ekstrem lebih penting', explanation: 'Bukti mendukung satu kriteria pada tingkat tertinggi.' }
] as const;
