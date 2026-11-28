'use client';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace/store';
import { CalculationLayout } from '@/components/calculation/CalculationLayout';
import type { Scenario } from '@/lib/dss/types';
import { Intro } from '@/components/ui/Intro';
import { Notice } from '@/components/ui/Notice';
import { Next } from '@/components/ui/Next';
import { Steps } from '@/components/workspace/Steps';
import { type Trace, TraceDialog } from '@/components/calculation/Trace';
import { DecisionMatrix } from './DecisionMatrix';
import { VectorNormalization } from './VectorNormalization';
import { WeightedMatrix } from './WeightedMatrix';
import { IdealSolutions } from './IdealSolutions';
import { IdealDistances } from './IdealDistances';
import { PreferenceScores } from './PreferenceScores';
import { FinalRanking } from './FinalRanking';

const stages = ['Matriks keputusan', 'Normalisasi', 'Matriks terbobot', 'Solusi ideal', 'Jarak ideal', 'Preferensi', 'Ranking akhir'];

export function TopsisPage() {
  const { active, analysis } = useWorkspace();
  return <TopsisWorkflow key={active.id} scenario={active} analysis={analysis} />;
}

function TopsisWorkflow({ scenario: s, analysis }: { scenario: Scenario; analysis: ReturnType<typeof useWorkspace>['analysis'] }) {
  const [stage, setStage] = useState(0);
  const [trace, setTrace] = useState<Trace | null>(null);
  const { status, ranking: result } = analysis;
  const weights = status.a?.weights ?? [];

  function openStage(next: number) {
    setTrace(null);
    setStage(next);
  }

  return <>
    <Intro title="Pemeringkatan alternatif" body={`TOPSIS klasik · ${s.locations.length} alternatif aktif · ${s.criteria.length} kriteria.`} />
    <Steps current="/topsis" />
    <CalculationLayout method="TOPSIS" stages={stages} stage={result ? stage : 0}
      onStageChange={openStage} canOpen={i => i === 0 || !!result} hideFooter={!result}
      finalAction={<Next href="/laporan">Lihat laporan hasil</Next>}>
      {!result ? <>
        <Notice>Perhitungan ditahan: {[
          !status.locations && 'Nama alternatif belum lengkap',
          !status.definitions && 'Definisi kriteria belum lengkap',
          !status.a?.consistent && 'AHP belum lengkap atau tidak konsisten',
          status.missing.length > 0 && `${status.missing.length} nilai belum valid`
        ].filter(Boolean).join('; ') || 'Periksa kembali bobot dan matriks keputusan'}.</Notice>
        <div className="ws-actions">
          {!status.definitions || !status.locations ? <Next href="/skenario">Tinjau skenario</Next>
            : !status.a?.consistent ? <Next href="/ahp">Tinjau pembobotan AHP</Next>
            : <Next href="/matriks">Tinjau matriks keputusan</Next>}
        </div>
      </> : <>
        {stage === 0 && <DecisionMatrix scenario={s} result={result} />}
        {stage === 1 && <VectorNormalization scenario={s} result={result} onTrace={setTrace} />}
        {stage === 2 && <WeightedMatrix scenario={s} result={result} weights={weights} onTrace={setTrace} />}
        {stage === 3 && <IdealSolutions scenario={s} result={result} onTrace={setTrace} />}
        {stage === 4 && <IdealDistances scenario={s} result={result} onTrace={setTrace} />}
        {stage === 5 && <PreferenceScores scenario={s} result={result} onTrace={setTrace} />}
        {stage === 6 && <FinalRanking result={result} onTrace={setTrace} />}
      </>}
    </CalculationLayout>
    {trace && <TraceDialog trace={trace} showPrecisionNote={false} close={() => setTrace(null)} />}
  </>;
}
