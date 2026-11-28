import { Variables } from '@/components/calculation/Formula';
import { type Scenario } from '@/lib/dss/types';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type TopsisResult } from '@/lib/dss/topsis';

export function DecisionMatrix({ scenario: s, result: t }: {
  scenario: Scenario;
  result: TopsisResult;
}) {
  return <Card title="01. Matriks keputusan" sub="Nilai xᵢⱼ dari snapshot skenario aktif.">
  <Variables group="topsis" />
  <Table>
    <thead>
      <tr>
        <th>Alternatif</th>
        {s.criteria.map(c => <th key={c.id}>
          {c.id}
          <small className="ws-id">
            {c.unit}
          </small>
        </th>)}
      </tr>
    </thead>
    <tbody>
      {t.raw.map((row, i) => <tr key={s.locations[i].id}>
        <th>
          {s.locations[i].id}
        </th>
        {row.map((v, j) => <td key={j} className="mono">
          {v}
        </td>)}
      </tr>)}
    </tbody>
  </Table>
</Card>;
}
