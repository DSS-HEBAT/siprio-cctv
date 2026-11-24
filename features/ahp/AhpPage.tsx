'use client';
import { useMemo, useState } from 'react';
import { useWorkspace } from '@/components/workspace/store';
import { CalculationLayout } from '@/components/calculation/CalculationLayout';
import { key, pairList, scale } from '@/lib/dss/pairwise';
import { suggestRevisions } from '@/lib/dss/consistency-review';
import { Intro } from '@/components/ui/Intro';
import { Notice } from '@/components/ui/Notice';
import { Next } from '@/components/ui/Next';
import { Steps } from '@/components/workspace/Steps';
import { type Trace, TraceDialog } from '@/components/calculation/Trace';
import { ReciprocalMatrix } from './ReciprocalMatrix';
import { PowerIteration } from './PowerIteration';
import { LambdaCalculation } from './LambdaCalculation';
import { ConsistencyCheck } from './ConsistencyCheck';
import { CriteriaWeights } from './CriteriaWeights';

const stages = ['Matriks perbandingan', 'Eigenvector', 'Lambda maksimum', 'Uji konsistensi', 'Bobot akhir'];
type Workspace = ReturnType<typeof useWorkspace>;

export function AhpPage() {
  const { active, update, analysis } = useWorkspace();
  return <AhpWorkflow key={active.id} scenario={active} update={update} result={analysis.status.a} />;
}

function AhpWorkflow({ scenario: s, update, result }: { scenario: Workspace['active']; update: Workspace['update']; result: Workspace['analysis']['status']['a'] }) {
  const [stage, setStage] = useState(0);
  const [iteration, setIteration] = useState(0);
  const [trace, setTrace] = useState<Trace | null>(null);
  const [focusPair, setFocusPair] = useState<string | null>(null);
  const suggestions = useMemo(() => suggestRevisions(s.criteria, s.pairs, result), [s.criteria, s.pairs, result]);
  const n = s.criteria.length;
  const pairCount = pairList(s.criteria).length;
  const activeStage = stage > 0 && !result ? 0 : stage === 4 && !result?.consistent ? 3 : stage;

  function canOpen(next: number) {
    return next === 0 || (next === 4 ? !!result?.consistent : !!result);
  }

  function openStage(next: number) {
    if (!canOpen(next)) return;
    setTrace(null);
    setFocusPair(null);
    setStage(next);
  }

  function reviewPair(pair: string) {
    setTrace(null);
    setFocusPair(pair);
    setStage(0);
  }

  function setPair(left: string, right: string, value: string) {
    if (value !== '' && !scale.includes(Number(value))) return;
    setIteration(0);
    update(old => {
      const pairs = { ...old.pairs };
      if (value === '') delete pairs[key(left, right)];
      else pairs[key(left, right)] = Number(value);
      return {
        ...old, pairs,
        weightSource: !old.weightSource || old.weightSource.startsWith('Simulasi')
          ? 'Penilaian pengguna · tinjau sumber dan validitas' : old.weightSource
      };
    });
  }

  return <>
    <Intro title="Pembobotan kriteria" body={`AHP · ${n} kriteria aktif · ${pairCount} pasangan perbandingan`} />
    <Steps current="/ahp" />
    <CalculationLayout method="AHP" stages={stages} stage={activeStage} onStageChange={openStage}
      canOpen={canOpen}
      finalAction={<Next href="/matriks">Lanjutkan matriks keputusan</Next>}
      nextAction={activeStage === 3 && !result?.consistent
        ? <button type="button" className="ws-button ws-primary" onClick={() => openStage(0)}>Revisi penilaian →</button>
        : undefined}>
      {activeStage === 0 && <>
        <ReciprocalMatrix scenario={s} suggestions={suggestions} focusPair={focusPair}
          setPair={setPair} />
        {!result && <Notice>Lengkapi seluruh {pairCount} perbandingan terlebih dahulu untuk menghitung bobot dan mengecek konsistensi.</Notice>}
      </>}
      {activeStage === 1 && result && <PowerIteration scenario={s} result={result} iteration={iteration} setIteration={setIteration} onTrace={setTrace} />}
      {activeStage === 2 && result && <LambdaCalculation scenario={s} result={result} onTrace={setTrace} />}
      {activeStage === 3 && result && <ConsistencyCheck result={result} criteria={s.criteria} suggestions={suggestions} onReview={reviewPair} />}
      {activeStage === 4 && result?.consistent && <CriteriaWeights scenario={s} result={result} />}
    </CalculationLayout>
    {trace && <TraceDialog trace={trace} close={() => setTrace(null)} />}
  </>;
}
