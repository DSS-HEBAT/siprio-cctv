import { Formula, Variables } from '@/components/calculation/Formula';
import { formulas } from '@/lib/explain';
import { type Scenario } from '@/lib/dss/types';
import { num, label, precise } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type Trace, TraceButton } from '@/components/calculation/Trace';
import { type TopsisResult } from '@/lib/dss/topsis';

export function IdealSolutions({ scenario: s, result: t, onTrace: setTrace }: {
  scenario: Scenario;
  result: TopsisResult;
  onTrace: (trace: Trace) => void;
}) {
  return <Card title="04. Solusi ideal" sub="Benefit: maksimum untuk A+, minimum untuk A−. Cost: sebaliknya.">
  <Formula tex={formulas.ideal} />
  <Variables group="topsis" />
  <Table>
    <thead>
      <tr>
        <th>Kriteria</th>
        <th>Jenis</th>
        <th>A+ · ideal positif</th>
        <th>A− · ideal negatif</th>
      </tr>
    </thead>
    <tbody>
      {s.criteria.map((c, j) => <tr key={c.id}>
        <th>
          {label(c)}
        </th>
        <td>
          <span className="criterion-type">
            {c.kind}
          </span>
        </td>
        {[true, false].map(p => {
          const op = (c.kind === 'benefit') === p ? 'max' : 'min';
          return <td key={String(p)} className={p ? 'ideal-positive' : 'ideal-negative'}>
            <TraceButton onClick={setTrace} trace={{
              title: `Ideal ${p ? '+' : '−'} · ${c.id}`,
              formula: `Aⱼ${p ? '+' : '−'} = ${op}ᵢ(vᵢⱼ)`,
              substitution: `${op}(${t.weighted.map(x => precise(x[j])).join(', ')})`,
              result: precise(p ? t.best[j] : t.worst[j])
            }}>
              {num(p ? t.best[j] : t.worst[j])}
            </TraceButton>
          </td>;
        })}
      </tr>)}
    </tbody>
  </Table>
</Card>;
}
