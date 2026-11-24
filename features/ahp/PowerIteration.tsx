import { Formula, Variables, Substitution } from '@/components/calculation/Formula';
import { IterationInsight } from './IterationInsight';
import { formulas } from '@/lib/explain';
import type { Scenario } from '@/lib/dss/types';
import { num, precise } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { type Trace, TraceButton } from '@/components/calculation/Trace';
import type { AhpResult } from '@/lib/dss/ahp';

export function PowerIteration({ scenario: s, result: a, iteration, setIteration, onTrace: setTrace }: {
  scenario: Scenario;
  result: AhpResult;
  iteration: number;
  setIteration: (v: number) => void;
  onTrace: (trace: Trace) => void;
}) {
  const iterIndex = Math.min(iteration, Math.max(0, a.iterations.length - 1));
  const it = a.iterations[iterIndex];
  return <Card title="02. Principal eigenvector" sub={`Power iteration · ${a.iterations.length} iterasi · toleransi perubahan maksimum 10⁻¹².`}>
  <Formula tex={formulas.power} />
  <Variables group="ahp" />
  {it && <>
    <label>Iterasi <select value={iterIndex} onChange={e => setIteration(Number(e.target.value))}>
      {a.iterations.map((_, i) => <option key={i} value={i}>
        {i + 1}
        {i === a.iterations.length - 1 ? ' · konvergen' : ''}
      </option>)}
    </select>
    </label>
    <IterationInsight
      sum={it.sum}
      error={it.error}
      index={iterIndex}
      total={a.iterations.length}
    />
    <p className="ws-help">Contoh substitusi {s.criteria[0].id} pada iterasi {iterIndex + 1}:</p>
    <Substitution value={a.matrix[0].map((v, j) => `${precise(v)} × ${precise(it.input[j])}`).join(' + ') + ' = ' + precise(it.product[0])} />
    <Substitution value={`${precise(it.product[0])} / ${precise(it.sum)} = ${precise(it.output[0])}`} />
    <Table>
      <thead>
        <tr>
          <th>Kriteria</th>
          <th>Bobot sebelumnya</th>
          <th>A × w</th>
          <th>Bobot baru</th>
        </tr>
      </thead>
      <tbody>
        {s.criteria.map((c, i) => <tr key={c.id}>
          <th>
            {c.id}
          </th>
          <td>
            {num(it.input[i], 8)}
          </td>
          <td>
            <TraceButton onClick={setTrace} trace={{
              title: `Iterasi ${iterIndex + 1} · ${c.id}`,
              formula: 'uᵢ = Σ(aᵢⱼ × wⱼ)',
              substitution: a.matrix[i].map((v, j) => `${precise(v)} × ${precise(it.input[j])}`).join(' + '),
              result: precise(it.product[i])
            }}>
              {num(it.product[i], 8)}
            </TraceButton>
          </td>
          <td>
            <TraceButton onClick={setTrace} trace={{
              title: `Bobot iterasi ${iterIndex + 1} · ${c.id}`,
              formula: 'wᵢ = uᵢ / Σu',
              substitution: `${precise(it.product[i])} / ${precise(it.sum)}`,
              result: precise(it.output[i])
            }}>
              {num(it.output[i], 8)}
            </TraceButton>
          </td>
        </tr>)}
      </tbody>
    </Table>
  </>}
</Card>;
}
