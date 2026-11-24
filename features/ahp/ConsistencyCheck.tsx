import { Formula, Substitution, Variables } from '@/components/calculation/Formula';
import { Card } from '@/components/ui/Card';
import { formulas } from '@/lib/explain';
import { num, precise } from '@/lib/format';
import type { Criterion } from '@/lib/dss/types';
import type { AhpResult } from '@/lib/dss/ahp';
import styles from './AhpPage.module.css';
import type { RevisionSuggestion } from '@/lib/dss/consistency-review';
import { ratio } from '@/lib/format';
import { Table } from '@/components/ui/Table';

export function ConsistencyCheck({ result, criteria, suggestions, onReview }: { result: AhpResult; criteria: Criterion[]; suggestions: RevisionSuggestion[]; onReview: (pair: string) => void }) {
  const n = criteria.length;
  const metrics = [
    ['λ maks', num(result.lambda, 8)],
    ['CI', num(result.ci, 8)],
    ['RI', num(result.ri, 2)],
    ['CR', num(result.cr * 100, 6) + '%']
  ];

  return <Card title="04. Uji konsistensi" sub="Rumus, substitusi angka, dan hasil ditampilkan langsung.">
    <div className={styles.consistencyMetrics}>
      {metrics.map(([name, value]) => <div key={name}><small>{name}</small><strong className="mono">{value}</strong></div>)}
    </div>
    <p className={styles.consistencyStatus} data-consistent={result.consistent}>{result.consistent ? 'Konsisten · CR ≤ 10%' : 'Tidak konsisten · revisi penilaian sebelum TOPSIS'}</p>
    <Variables group="ahp" />
    <p className="ws-help">Gunakan λ maksimum dari tahap 03 dan random index (RI) untuk {n} kriteria.</p>
    <div className={styles.consistencyDetails}>
      <section>
        <h3>Consistency index (CI)</h3>
        <Formula tex={n > 1 ? formulas.ci : String.raw`CI=0\quad(n=1)`} />
        {n > 1 && <Substitution value={`(${precise(result.lambda)} − ${n}) / (${n} − 1)`} />}
        <strong className="mono">CI = {num(result.ci, 8)}</strong>
      </section>
      <section>
        <h3>Consistency ratio (CR)</h3>
        <Formula tex={result.ri ? formulas.cr : String.raw`CR=0\quad(n\le2)`} />
        {result.ri ? <Substitution value={`${precise(result.ci)} / ${result.ri}`} /> : <p>RI = 0; uji rasio tidak diperlukan.</p>}
        <strong className="mono">CR = {num(result.cr * 100, 6)}%</strong>
      </section>
    </div>
    {!result.consistent && <section className={styles.revision}>
      <h3>Pasangan yang perlu ditinjau</h3>
      <p>Prioritas berdasarkan penurunan CR terbesar dari simulasi penggantian satu penilaian Saaty. Saran bukan bukti penilaian salah dan tidak mengubah input otomatis.</p>
      {suggestions.length ? <Table>
        <thead><tr><th>Pasangan (baris / kolom)</th><th>Saat ini</th><th>Saran rasio</th><th>CR jika diubah sendiri</th><th>Aksi</th></tr></thead>
        <tbody>{suggestions.map(item => <tr key={item.pair}>
          <th>{item.left} / {item.right}</th>
          <td>{ratio(item.current)}</td><td>{ratio(item.suggested)}</td>
          <td>{num(item.cr * 100, 4)}%</td>
          <td><button className="text-action" type="button" onClick={() => onReview(item.pair)}>Tinjau pasangan {item.left} / {item.right}</button></td>
        </tr>)}</tbody>
      </Table> : <p>Tidak ditemukan penggantian satu pasangan yang menurunkan CR. Tinjau beberapa penilaian bersama.</p>}
      <p className="ws-help">Ubah satu pasangan, lalu periksa CR kembali. Pertahankan pertimbangan substantif penilai; CR tidak mengukur kebenaran penilaian.</p>
    </section>}
    <p className="ws-help">CR mengukur konsistensi internal perbandingan. Angka tampilan dibulatkan, mesin menggunakan presisi penuh.</p>
  </Card>;
}
