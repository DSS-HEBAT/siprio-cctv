import { Card } from '@/components/ui/Card';
import { type Trace } from '@/components/calculation/Trace';
import { Ranking } from '@/components/calculation/Ranking';
import type { TopsisResult } from '@/lib/dss/topsis';

export function FinalRanking({ result, onTrace }: {
  result: TopsisResult;
  onTrace: (trace: Trace) => void;
}) {
  return <Card title="07. Ranking akhir" sub="Skor preferensi diurutkan secara descending. Apabila terdapat skor dengan nilai yang sama dalam batas toleransi, skor terkait mendapat peringkat seri.">
    {!result.discriminating && <p className="ws-help">Seluruh alternatif seri; data tidak membedakan prioritas.</p>}
    <Ranking result={result} onTrace={onTrace} />
  </Card>;
}
