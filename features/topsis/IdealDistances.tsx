import { Formula, Variables } from '@/components/calculation/Formula';
import { formulas } from '@/lib/explain';
import { type Scenario } from '@/lib/dss/types';
import { num, precise } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type Trace, TraceButton } from '@/components/calculation/Trace';
import { type TopsisResult } from '@/lib/dss/topsis';

export function IdealDistances({ scenario: s, result: t, onTrace: setTrace }: {
  scenario: Scenario;
  result: TopsisResult;
  onTrace: (trace: Trace) => void;
}) {
  return <Card title="05. Jarak solusi ideal" sub="Hitung jarak Euclidean setiap alternatif terhadap solusi ideal positif dan negatif.">
  <Formula tex={formulas.distance} />
  <Variables group="topsis" />
  <Table>
    <thead>
      <tr>
        <th>Alternatif</th>
        <th>D+</th>
        <th>D−</th>
      </tr>
    </thead>
    <tbody>
      {s.locations.map((l, i) => {
        const row = t.rows.find(x => x.id === l.id)!;
        return <tr key={l.id}>
          <th>
            {l.id}
          </th>
          {[true, false].map(p => <td key={String(p)}>
            <TraceButton onClick={setTrace} trace={{
              title: `Jarak ${p ? '+' : '−'} · ${l.id}`,
              formula: `Dᵢ${p ? '+' : '−'} = √Σⱼ(vᵢⱼ − Aⱼ${p ? '+' : '−'})²`,
              substitution: `√(${t.weighted[i].map((v, j) => `(${precise(v)} − ${precise((p ? t.best : t.worst)[j])})²`).join(' + ')})`,
              result: precise(p ? row.positive : row.negative)
            }}>
              {num(p ? row.positive : row.negative, 6)}
            </TraceButton>
          </td>)}
        </tr>;
      })}
    </tbody>
  </Table>
</Card>;
}
