import { Formula, Variables } from '@/components/calculation/Formula';
import { formulas } from '@/lib/explain';
import type { Scenario } from '@/lib/dss/types';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type Trace, TraceButton } from '@/components/calculation/Trace';
import { num, precise, label } from '@/lib/format';
import type { TopsisResult } from '@/lib/dss/topsis';

export function PreferenceScores({ scenario, result, onTrace }: {
  scenario: Scenario;
  result: TopsisResult;
  onTrace: (trace: Trace) => void;
}) {
  // Keep input alternative order; sorting belongs to the final ranking stage.
  const rows = scenario.locations.map(location => result.rows.find(row => row.id === location.id)!);
  return <Card title="06. Nilai preferensi" sub="Hitung kedekatan relatif setiap alternatif terhadap solusi ideal positif.">
    <Formula tex={formulas.score} />
    <Variables group="topsis" />
    <Table>
      <thead><tr><th>Alternatif</th><th>D+</th><th>D−</th><th>Skor preferensi (CC)</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>
        <th>{label(row)}</th><td>{num(row.positive, 6)}</td><td>{num(row.negative, 6)}</td>
        <td><TraceButton onClick={onTrace} trace={{
          title: `Preferensi ${row.id}`,
          formula: 'CC = D− / (D+ + D−)',
          substitution: row.positive + row.negative === 0 ? 'D+ = D− = 0; skor netral' : `${precise(row.negative)} / (${precise(row.positive)} + ${precise(row.negative)})`,
          result: precise(row.score)
        }}>{num(row.score, 6)}</TraceButton></td>
      </tr>)}</tbody>
    </Table>
  </Card>;
}
