import { Formula, Variables } from '@/components/calculation/Formula';
import { formulas } from '@/lib/explain';
import { type Scenario } from '@/lib/dss/types';
import { num, precise } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type Trace, TraceButton } from '@/components/calculation/Trace';
import { type TopsisResult } from '@/lib/dss/topsis';

export function WeightedMatrix({ scenario: s, result: t, weights, onTrace: setTrace }: {
  scenario: Scenario;
  result: TopsisResult;
  weights: number[];
  onTrace: (trace: Trace) => void;
}) {
  return <Card title="03. Matriks terbobot" sub="Kalikan setiap nilai normalisasi dengan bobot kriteria dari AHP.">
  <Formula tex={formulas.weighted} />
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
        <th>Bobot w</th>
        {weights.map((w, j) => <td key={j}>
          {num(w, 6)}
        </td>)}
      </tr>
      {t.weighted.map((row, i) => <tr key={s.locations[i].id}>
        <th>
          {s.locations[i].id}
        </th>
        {row.map((v, j) => <td key={j}>
          <TraceButton onClick={setTrace} trace={{
            title: `Terbobot ${s.locations[i].id} · ${s.criteria[j].id}`,
            formula: 'vᵢⱼ = rᵢⱼ × wⱼ',
            substitution: `${precise(t.normalized[i][j])} × ${precise(weights[j])}`,
            result: precise(v)
          }}>
            {num(v)}
          </TraceButton>
        </td>)}
      </tr>)}
    </tbody>
  </Table>
</Card>;
}
