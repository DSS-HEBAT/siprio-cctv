import { useEffect, useRef } from 'react';
import { Formula, Variables } from '@/components/calculation/Formula';
import { formulas } from '@/lib/explain';
import type { Scenario } from '@/lib/dss/types';
import { key, pairList, reciprocalEntry, scale } from '@/lib/dss/pairwise';
import { ratio } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import type { RevisionSuggestion } from '@/lib/dss/consistency-review';
import { saatyLevels } from './saaty-judgment';
import styles from './AhpPage.module.css';

export function ReciprocalMatrix({ scenario, suggestions, focusPair, setPair }: {
  scenario: Scenario;
  suggestions: RevisionSuggestion[];
  focusPair: string | null;
  setPair: (left: string, right: string, value: string) => void;
}) {
  const selected = useRef<HTMLSelectElement>(null);
  const pairs = pairList(scenario.criteria);
  const filled = pairs.filter(([a, b]) => scale.includes(scenario.pairs[key(a.id, b.id)])).length;
  useEffect(() => {
    if (focusPair) selected.current?.focus();
  }, [focusPair]);

  return <Card title="01. Matriks perbandingan berpasangan" sub="Isi perbandingan pada kotak putih (segitiga atas). Nilai diagonal otomatis 1 dan kotak abu-abu terisi nilai kebalikannya.">
    <div className={styles.matrixStatus}>
      <strong aria-live="polite">{filled}/{pairs.length} pasangan terisi</strong>
      <span>Angka bulat (2–9): kriteria baris lebih penting · Pecahan (1/2–1/9): kriteria kolom lebih penting</span>
    </div>
    <div className={styles.criteriaKey}>{scenario.criteria.map(c => <span key={c.id}><b>{c.id}</b>: {c.name}</span>)}</div>
    <div className={styles.matrixLayout}>
      <div className={styles.matrixTable}>
        <Table>
          <thead><tr><th scope="col">Baris / kolom</th>{scenario.criteria.map(c => <th scope="col" key={c.id} title={c.name}>{c.id}</th>)}</tr></thead>
          <tbody>{scenario.criteria.map((row, i) => <tr key={row.id}>
            <th scope="row" title={row.name}>{row.id}</th>
            {scenario.criteria.map((column, j) => {
              const value = reciprocalEntry(scenario.criteria, scenario.pairs, i, j);
              const pair = key(row.id, column.id);
              const review = suggestions.find(item => item.pair === pair);
              return <td key={column.id} className={i === j ? 'matrix-diagonal' : i < j ? 'matrix-entered' : 'matrix-reciprocal'} data-review={!!review}>
                {i < j ? <select ref={focusPair === pair ? selected : undefined} value={value === null ? '' : String(value)}
                  aria-label={`Penilaian ${row.id} terhadap ${column.id}`}
                  title={review ? `Tinjau rasio; saran ${ratio(review.suggested)}` : `${row.name} terhadap ${column.name}`}
                  onChange={e => setPair(row.id, column.id, e.target.value)}>
                  <option value="">—</option>
                  {saatyLevels.map(level => <option key={level.value} value={level.value}>{level.value}</option>)}
                  {saatyLevels.slice(1).map(level => <option key={1 / level.value} value={1 / level.value}>1/{level.value}</option>)}
                </select> : <span className="mono">{value === null ? '—' : ratio(value)}</span>}
              </td>;
            })}
          </tr>)}</tbody>
        </Table>
        {suggestions.length > 0 && <p className="ws-help">Sel berwarna kuning adalah pasangan yang disarankan untuk ditinjau pada uji konsistensi.</p>}
        <Formula tex={formulas.pair} />
        <Variables group="ahp" />
      </div>
      <aside className={styles.legend}>
        <h3>Skala Saaty 1–9</h3>
        <dl>{saatyLevels.map(level => <span key={level.value} style={{display:'contents'}}><dt>{level.value}</dt><dd>{level.label}</dd></span>)}</dl>
        <p>Pilih pecahan (1/2–1/9) jika kriteria di kolom atas lebih penting. Contoh: C1 (baris) 3× lebih penting dari C2 (kolom), maka C2 terhadap C1 bernilai 1/3.</p>
      </aside>
    </div>
  </Card>;
}
