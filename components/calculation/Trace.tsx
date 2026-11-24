'use client';
import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { Dialog } from '@/components/workspace/dialog';
import { Formula, Substitution, Variables } from './Formula';
import { traceFormula } from '@/lib/explain';

export type Trace = {
  title: string;
  formula: string;
  substitution: string;
  result: string;
  note?: string;
};
export function TraceDialog({ trace, close, showPrecisionNote = true }: {
  trace: Trace;
  close: () => void;
  showPrecisionNote?: boolean;
}) {
  return <Dialog title={trace.title} sub="Jejak perhitungan dari skenario aktif" onClose={close}>
    <div className="trace-block">
      <span className="kicker">01 / Rumus</span>
      <Formula tex={traceFormula(trace.formula).tex} />
      <Variables group={traceFormula(trace.formula).group} />
    </div>
    <div className="trace-block">
      <span className="kicker">02 / Substitusi angka</span>
      <Substitution value={trace.substitution} />
    </div>
    <section className="summary-banner">
      <p className="kicker">03 / Hasil</p>
      <h2 className="mono">
        {trace.result}
      </h2>
    </section>
    {(trace.note || showPrecisionNote) && <aside className="trace-note">
      <Info size={18} aria-hidden="true" />
      <div>
        <strong>
          {trace.note ? 'Interpretasi hasil' : 'Presisi perhitungan'}
        </strong>
        <p>
          {trace.note ?? 'Angka ditampilkan dengan pembulatan; perhitungan menggunakan presisi penuh.'}
        </p>
      </div>
    </aside>}
  </Dialog>;
}
export function TraceButton({ trace, onClick, children }: {
  trace: Trace;
  onClick: (t: Trace) => void;
  children?: ReactNode;
}) {
  return <button
    type="button"
    className="trace-cell"
    title="Buka rumus dan substitusi"
    onClick={() => onClick(trace)}
  >
    {children ?? 'Lihat jejak'} <Info size={12} aria-hidden="true" />
  </button>;
}
