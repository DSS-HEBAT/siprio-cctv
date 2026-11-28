import { Formula, Variables } from '@/components/calculation/Formula';
import { formulas } from '@/lib/explain';
import { type Scenario } from '@/lib/dss/types';
import { num, precise } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type Trace, TraceButton } from '@/components/calculation/Trace';
import { type TopsisResult } from '@/lib/dss/topsis';

export function VectorNormalization({ scenario: s, result: t, onTrace: setTrace }: {
  scenario: Scenario;
  result: TopsisResult;
  onTrace: (trace: Trace) => void;
}) {
  return <Card title="02. Normalisasi vektor" sub="Setarakan skala kriteria menggunakan normalisasi vektor. Klik nilai sel untuk menelusuri perhitungan lengkap.">
  <Formula tex={formulas.norm} />
  <Variables group="topsis" />
  <Table>
    <thead>
      <tr>
        <th>Alternatif</th>
        {s.criteria.map(c => <th key={c.id}>
          {c.id}
        </th>)}
      </tr>
    </thead>
    <tbody>
      <tr className="matrix-summary-row">
        <th>√Σ x²</th>
        {t.denom.map((v, j) => <td key={j}>
          <TraceButton onClick={setTrace} trace={{
            title: `Pembagi ${s.criteria[j].id}`,
            formula: '√Σᵢ xᵢⱼ²',
            substitution: `√(${t.raw.map(row => `${precise(row[j])}²`).join(' + ')})`,
            result: precise(v)
          }}>
            {num(v)}
          </TraceButton>
        </td>)}
      </tr>
      {t.normalized.map((row, i) => <tr key={s.locations[i].id}>
        <th>
          {s.locations[i].id}
        </th>
        {row.map((v, j) => <td key={j}>
          <TraceButton onClick={setTrace} trace={{
            title: `Normalisasi ${s.locations[i].id} · ${s.criteria[j].id}`,
            formula: 'rᵢⱼ = xᵢⱼ / √Σᵢ xᵢⱼ²',
            substitution: t.denom[j] === 0 ? 'Kolom nol: normalisasi ditetapkan 0, bukan pembagian 0/0.' : `${t.raw[i][j]} / √(${t.raw.map(x => `${precise(x[j])}²`).join(' + ')})`,
            result: precise(v),
            note: t.denom[j] === 0 ? 'Kolom nol: tidak membedakan alternatif, hasil normalisasi ditetapkan 0.' : undefined
          }}>
            {num(v)}
          </TraceButton>
        </td>)}
      </tr>)}
    </tbody>
  </Table>
</Card>;
}
