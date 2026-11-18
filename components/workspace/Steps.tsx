'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useWorkspace } from './store';

const steps = [['/skenario', 'Pilih use case'], ['/ahp', 'Bobot AHP'], ['/matriks', 'Matriks'], ['/topsis', 'TOPSIS'], ['/laporan', 'Laporan']];
export function Steps({ current }: {
  current: string;
}) {
  const { analysis: { status: r, ranking: t } } = useWorkspace();
  const nav = useRef<HTMLElement>(null);
  const done = [!!(r.locations && r.definitions), !!r.a?.consistent, !!r.definitions && r.missing.length === 0, !!t?.discriminating, false];
  useEffect(() => {
    const el = nav.current, item = el?.querySelector<HTMLElement>('[aria-current="step"]');
    if (el && item) {
      const left = item.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
      el.scrollLeft = Math.max(0, left - (el.clientWidth - item.clientWidth) / 2);
    }
  }, [current]);
  return <div className="workflow-wrapper">
    <nav ref={nav} aria-label="Tahapan analisis" className="workflow-nav">
      {steps.map(([h, n], i) => <Link
        href={h}
        key={h}
        aria-current={h === current ? 'step' : undefined}
        aria-label={`${i + 1}. ${n}${done[i] ? ' · data tersedia' : ''}`}
      >
        <span className="workflow-step-index">
          {done[i] && h !== current ? <CheckCircle2 size={15} /> : String(i + 1).padStart(2, '0')}
        </span>
        <span className="workflow-step-label">
          {n}
        </span>
      </Link>)}
    </nav>
  </div>;
}
