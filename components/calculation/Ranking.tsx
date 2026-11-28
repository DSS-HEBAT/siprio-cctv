'use client';
import type { topsis } from '@/lib/dss/topsis';
import { num, label, precise } from '@/lib/format';
import { Table } from '@/components/ui/Table';
import { TraceButton, type Trace } from './Trace';

export function Ranking({ result: t, onTrace, compact = false }: {
  result: ReturnType<typeof topsis>;
  onTrace?: (t: Trace) => void;
  compact?: boolean;
}) {
  return t ? <Table>
    <thead>
      <tr>
        <th>Rank</th>
        <th>Alternatif</th>
        <th>Skor preferensi</th>
        {!compact && <>
          <th>D+</th>
          <th>D−</th>
        </>}
      </tr>
    </thead>
    <tbody>
      {t.rows.map(l => <tr key={l.id} className={l.rank === 1 && t.discriminating ? 'top-ranked-row' : ''}>
        <td>
          <span className="rank-number mono">
            {String(l.rank).padStart(2, '0')}
          </span>
        </td>
        <th>
          {label(l)}
        </th>
        <td>
          <div className="ws-score">
            <div className="ws-bar">
              <span style={{ width: `${l.score * 100}%` }} />
            </div>
            {onTrace ? <TraceButton onClick={onTrace} trace={{
              title: `Skor preferensi ${l.id}`,
              formula: 'CC = D− / (D+ + D−)',
              substitution: l.positive + l.negative === 0 ? 'D+ = D− = 0' : `${precise(l.negative)} / (${precise(l.positive)} + ${precise(l.negative)})`,
              result: precise(l.score),
              note: l.positive + l.negative === 0 ? 'Tidak ada pemisahan; skor netral 0,5.' : `Peringkat ${l.rank} dari ${t.rows.length}. Skor relatif, bukan probabilitas.`
            }}>
              {num(l.score)}
            </TraceButton> : <span className="mono">
              {num(l.score)}
            </span>}
          </div>
        </td>
        {!compact && <>
          <td className="mono">
            {num(l.positive)}
          </td>
          <td className="mono">
            {num(l.negative)}
          </td>
        </>}
      </tr>)}
    </tbody>
  </Table> : <p className="ws-empty">Hasil belum tersedia.</p>;
}
