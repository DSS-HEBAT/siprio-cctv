export const num = (n: number, d = 4) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
export const value = (v: string) => v.trim() === '' ? null : Number(v);
export const ratio = (v: number) => v < 1 ? `1/${Math.round(1 / v)}` : String(v);
export const label = (x: {
  id: string;
  name: string;
}) => x.name ? `${x.id}: ${x.name}` : x.id + ': belum diisi';
export const precise = (n: number) => Number(n.toPrecision(10)).toString();
