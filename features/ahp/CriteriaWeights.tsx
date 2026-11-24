import { Formula } from '@/components/calculation/Formula';
import type { Scenario } from '@/lib/dss/types';
import { num, label } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import type { AhpResult } from '@/lib/dss/ahp';

export function CriteriaWeights({ scenario: s, result: a }: {
  scenario: Scenario;
  result: AhpResult;
}) {
  return <Card title="05. Bobot akhir" sub="Bobot hanya diteruskan ke TOPSIS jika CR memenuhi ambang.">
  <div className="ws-weight-list">
    {s.criteria.map((c, i) => <div key={c.id}>
      <div>
        <span>
          {label(c)}
        </span>
        <span className="mono">
          {num(a.weights[i] * 100, 2)}%</span>
      </div>
      <div className="ws-bar">
        <span style={{ width: `${a.weights[i] * 100}%` }} />
      </div>
    </div>)}
  </div>
  <Formula tex={String.raw`\sum_j w_j=1`} />
  <p className="ws-help">Σw = {num(a.weights.reduce((x, y) => x + y, 0), 8)}
  </p>
</Card>;
}
