'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import styles from './CalculationLayout.module.css';

type Props = {
  method: 'AHP' | 'TOPSIS';
  stages: readonly string[];
  stage: number;
  onStageChange: (index: number) => void;
  canOpen?: (index: number) => boolean;
  children: ReactNode;
  finalAction?: ReactNode;
  nextAction?: ReactNode;
  hideFooter?: boolean;
};

/** One active calculation panel, shared by both methods. No numerical logic. */
export function CalculationLayout({ method, stages, stage, onStageChange,
  canOpen = () => true, children, finalAction, nextAction, hideFooter = false }: Props) {
  const section = useRef<HTMLElement>(null);
  const previousStage = useRef(stage);
  const last = stage === stages.length - 1;

  useEffect(() => {
    if (previousStage.current === stage) return;
    previousStage.current = stage;
    section.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    const nav = section.current?.querySelector('nav');
    const active = nav?.querySelector<HTMLElement>('[aria-current="step"]');
    if (nav && active) nav.scrollLeft += active.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - active.clientWidth) / 2;
  }, [stage]);

  function navigate(index: number) {
    if (index >= 0 && index < stages.length && canOpen(index)) onStageChange(index);
  }

  return <section ref={section} className={styles.layout} aria-label={`Tahapan ${method}`}>
    <div className={styles.navigation}>
      <div className={styles.heading}>
        <h3>Tahapan {method}</h3>
        <small className="mono" aria-live="polite">Tahap {stage + 1} dari {stages.length}</small>
      </div>
      <nav className={styles.steps} aria-label={`Navigasi perhitungan ${method}`}>
        {stages.map((name, i) => <button key={name} type="button"
          aria-current={stage === i ? 'step' : undefined} disabled={!canOpen(i)}
          onClick={() => navigate(i)}>
          <span className="mono">{String(i + 1).padStart(2, '0')}</span>
          <strong>{name}</strong>
        </button>)}
      </nav>
    </div>
    <div className={styles.content} key={stage}>{children}</div>
    {!hideFooter && <div className={styles.footer}>
      <button type="button" className="ws-button ws-outline" disabled={stage === 0}
        onClick={() => navigate(stage - 1)}>← {stage > 0 ? stages[stage - 1] : 'Sebelumnya'}</button>
      {nextAction ?? (last ? finalAction : <button type="button" className="ws-button ws-primary"
        disabled={!canOpen(stage + 1)} onClick={() => navigate(stage + 1)}>
        {stages[stage + 1]} →
      </button>)}
    </div>}
  </section>;
}
