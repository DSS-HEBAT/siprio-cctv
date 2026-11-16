const T = String.raw;
export const formulas = {
  pair: T`a_{ii}=1,\quad a_{ji}=1/a_{ij}`,
  power: T`w_i^{(0)}=1/n,\quad u^{(k)}=Aw^{(k-1)},\quad w^{(k)}=\frac{u^{(k)}}{\sum_i u_i^{(k)}}`,
  product: T`u_i=\sum_{j=1}^{n}a_{ij}w_j`,
  weight: T`w_i=\frac{u_i}{\sum_{j=1}^n u_j}`,
  lambda: T`\lambda_{\max}=\frac{1}{n}\sum_{i=1}^{n}\frac{(Aw)_i}{w_i}`,
  ci: T`CI=\frac{\lambda_{\max}-n}{n-1}`,
  cr: T`CR=\frac{CI}{RI}`,
  norm: T`r_{ij}=\frac{x_{ij}}{\sqrt{\sum_{i=1}^{m}x_{ij}^2}}`,
  denominator: T`q_j=\sqrt{\sum_{i=1}^{m}x_{ij}^2}`,
  weighted: T`v_{ij}=r_{ij}w_j`,
  ideal: T`A_j^+=\begin{cases}\max_i v_{ij}&\text{benefit}\\\min_i v_{ij}&\text{cost}\end{cases}\quad A_j^-=\begin{cases}\min_i v_{ij}&\text{benefit}\\\max_i v_{ij}&\text{cost}\end{cases}`,
  distance: T`D_i^{\pm}=\sqrt{\sum_{j=1}^{n}(v_{ij}-A_j^{\pm})^2}`,
  score: T`CC_i=\frac{D_i^-}{D_i^++D_i^-}`,
} as const;
export const glossary = {
  ahp: [['A, aᵢⱼ', 'Matriks perbandingan dan kepentingan kriteria i terhadap j.'], ['n', 'Jumlah kriteria aktif.'], ['w, wᵢ', 'Vektor bobot dan bobot kriteria i; jumlah bobot = 1.'], ['k, u', 'Indeks iterasi dan hasil perkalian matriks dengan bobot sebelumnya.'], ['λmax', 'Nilai eigen utama (dihampiri melalui rata-rata rasio Aw/w).'], ['CI, RI, CR', 'Consistency Index, Random Index sesuai n, dan Consistency Ratio.']],
  topsis: [['i, j', 'Indeks alternatif dan kriteria.'], ['m, n', 'Jumlah alternatif dan kriteria.'], ['xᵢⱼ, qⱼ', 'Nilai mentah dan norma Euclidean kolom j.'], ['rᵢⱼ, vᵢⱼ, wⱼ', 'Nilai normalisasi, nilai terbobot, bobot AHP.'], ['Aⱼ+, Aⱼ−', 'Solusi ideal positif dan negatif tiap kriteria.'], ['Dᵢ+, Dᵢ−', 'Jarak Euclidean ke solusi ideal positif dan negatif.'], ['CCᵢ', 'Skor preferensi relatif; bukan probabilitas kriminalitas.']],
} as const;
export function precision(x: number) {
  const s = Number(x.toPrecision(12)).toString();
  if (!s.includes('e'))
    return s;
  const [m, e] = s.split('e'), sign = m.startsWith('-') ? '-' : '', parts = m.replace(/^-/, '').split('.'), digits = parts.join(''), pos = parts[0].length + Number(e);
  return sign + (pos <= 0 ? '0.' + '0'.repeat(-pos) + digits : pos >= digits.length ? digits + '0'.repeat(pos - digits.length) : digits.slice(0, pos) + '.' + digits.slice(pos));
}
// Numeric expressions only. The caller supplies the TeX for symbolic formulas.
export function numberTex(s: string) {
  return s.replace(/([+-]?\d+(?:\.\d+)?)e([+-]?\d+)/gi, (_m, a, b) => `${a}\\times10^{${Number(b)}}`).replaceAll('−', '-').replaceAll('×', '\\times ').replaceAll('≤', '\\le ').replaceAll('²', '^2').replaceAll('√(', '\\sqrt{').replaceAll('max(', '\\max(').replaceAll('min(', '\\min(');
}
// Balanced root conversion, including nested numeric parentheses.
export function numericExpression(s: string): string | null {
  if (!/^[0-9eE.\s+\-−×*/()²√≤,=maxin]+$/.test(s))
    return null;
  let out = '', depth = 0;
  const roots: number[] = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '√' && s[i + 1] === '(') {
      depth++;
      roots.push(depth);
      out += '\\sqrt{';
      i++;
      continue;
    }
    if (s[i] === '(') {
      depth++;
      out += '(';
      continue;
    }
    if (s[i] === ')') {
      if (roots.at(-1) === depth) {
        roots.pop();
        out += '}';
      }
      else
        out += ')';
      depth--;
      continue;
    }
    out += s[i];
  }
  if (depth !== 0 || roots.length)
    return null;
  return numberTex(out);
}
export function traceFormula(s: string): {
  tex: string;
  group: keyof typeof glossary;
} {
  const a: Record<string, string> = {
    'aᵢᵢ = 1': T`a_{ii}=1`,
    'aᵢⱼ = penilaian Saaty': T`a_{ij}\in\{1/9,\ldots,1,\ldots,9\}`,
    'aᵢⱼ = 1 / aⱼᵢ': T`a_{ij}=1/a_{ji}`,
    'uᵢ = Σ(aᵢⱼ × wⱼ)': formulas.product,
    'wᵢ = uᵢ / Σu': formulas.weight,
    '(Aw)ᵢ / wᵢ': T`(Aw)_i/w_i`,
    'λmax = Σ((Aw)ᵢ / wᵢ) / n': formulas.lambda,
    'CI = (λmax − n)/(n − 1)': formulas.ci,
    'CR = CI / RI': formulas.cr,
    'CR = 0 (n ≤ 2)': T`CR=0\quad(n\le2)`
  };
  if (a[s])
    return { tex: a[s], group: 'ahp' };
  const b: Record<string, string> = {
    '√Σᵢ xᵢⱼ²': formulas.denominator,
    'rᵢⱼ = xᵢⱼ / √Σᵢ xᵢⱼ²': formulas.norm,
    'vᵢⱼ = rᵢⱼ × wⱼ': formulas.weighted,
    'CC = D− / (D+ + D−)': formulas.score
  };
  if (b[s])
    return { tex: b[s], group: 'topsis' };
  if (s.startsWith('Aⱼ'))
    return { tex: `A_j^{${s.includes('+') ? '+' : '-'}}=\\${s.includes('max') ? 'max' : 'min'}_i(v_{ij})`, group: 'topsis' };
  if (s.startsWith('Dᵢ'))
    return { tex: `D_i^{${s.includes('+') ? '+' : '-'}}=\\sqrt{\\sum_j(v_{ij}-A_j^{${s.includes('+') ? '+' : '-'}})^2}`, group: 'topsis' };
  return { tex: formulas.score, group: 'topsis' };
}
