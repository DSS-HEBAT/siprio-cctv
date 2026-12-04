'use client';
import { useWorkspace } from '@/components/workspace/store';
import { num } from '@/lib/format';
import { Intro } from '@/components/ui/Intro';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/workspace/Steps';
import { Ranking } from '@/components/calculation/Ranking';
export function Report() {
  const { active: s, analysis: { status, ranking: t } } = useWorkspace();
  const a = status.a;
  return <>
    <Intro
      title="Laporan analisis"
      body="Ringkasan bobot dan hasil pemeringkatan AHP - TOPSIS."
    />
    <Steps current="/laporan" />
    <div className="report-overview">
      <section className="summary-banner">
        <p className="kicker">Ringkasan rekomendasi</p>
        <h2>
          {t?.discriminating ? t.rows.filter(a => a.rank === 1).map(a => a.id).join(" / ") : "Belum ada prioritas"}
        </h2>
        <p>
          {t?.discriminating ? 'Prioritas relatif berdasarkan kriteria dan bobot aktif.' : 'Lengkapi data atau periksa alternatif yang seri.'}
        </p>
      </section>
      <div className="report-summary">
        <small>Konsistensi AHP</small>
        <strong>{a ? num(a.cr * 100, 2) + '%' : '—'}</strong>
        <span className={a?.consistent ? 'status-success' : 'status-warning'}>
          {a ? a.consistent ? 'Konsisten' : 'Perlu revisi' : 'Belum lengkap'}
        </span>
      </div>
    </div>
    <Card title={s.name.replaceAll(' · ', ': ')} sub={`Jatinangor: ${s.locations.length} alternatif: ${s.criteria.length} kriteria`}>
      <Ranking result={t} />
    </Card>
  </>;
}
