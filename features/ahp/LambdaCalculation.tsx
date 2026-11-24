import { Formula, Variables, Substitution } from '@/components/calculation/Formula';
import { formulas } from '@/lib/explain';
import type { Scenario } from '@/lib/dss/types';
import { num, precise } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type Trace, TraceButton } from '@/components/calculation/Trace';
import type { AhpResult } from '@/lib/dss/ahp';

export function LambdaCalculation({ scenario: s, result: a, onTrace: setTrace }: {
  scenario: Scenario;
  result: AhpResult;
  onTrace: (trace: Trace) => void;
}) {
  const n = s.criteria.length;
  return <Card title="03. Lambda maksimum" sub="Rata-rata rasio A × w terhadap bobot akhir.">
  <Formula tex={formulas.lambda} />
  <Variables group="ahp" />
  <Table>
    <thead>
      <tr>
        <th>Kriteria</th>
        <th>Aw</th>
        <th>w</th>
        <th>Aw/w</th>
      </tr>
    </thead>
    <tbody>
      {s.criteria.map((c, i) => <tr key={c.id}>
        <th>
          {c.id}
        </th>
        <td>
          {num(a.aw[i], 8)}
        </td>
        <td>
          {num(a.weights[i], 8)}
        </td>
        <td>
          <TraceButton onClick={setTrace} trace={{
            title: `Rasio eigen · ${c.id}`,
            formula: '(Aw)ᵢ / wᵢ',
            substitution: `${precise(a.aw[i])} / ${precise(a.weights[i])}`,
            result: precise(a.ratios[i])
          }}>
            {num(a.ratios[i], 8)}
          </TraceButton>
        </td>
      </tr>)}
    </tbody>
  </Table>
  <p className="ws-help">Substitusi lambda maksimum:</p>
  <Substitution value={`(${a.ratios.map(precise).join(' + ')}) / ${n} = ${precise(a.lambda)}`} />
  <TraceButton onClick={setTrace} trace={{
    title: 'Lambda maksimum',
    formula: 'λmax = Σ((Aw)ᵢ / wᵢ) / n',
    substitution: `(${a.ratios.map(precise).join(' + ')}) / ${n}`,
    result: precise(a.lambda)
  }}>λmax = {num(a.lambda, 8)}
  </TraceButton>
</Card>;
}
