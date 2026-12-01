'use client';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, ClipboardList, MapPin, Scale, Grid3X3 } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { PriorityMap } from './PriorityMap';
import styles from './Dashboard.module.css';
import { Intro } from '@/components/ui/Intro';
import { Card } from '@/components/ui/Card';
import { Metric } from '@/components/ui/Metric';
import { Notice } from '@/components/ui/Notice';
import { Next } from '@/components/ui/Next';
import { Ranking } from '@/components/calculation/Ranking';
import { Steps } from '@/components/workspace/Steps';
import { num } from '@/lib/format';

export function Dashboard() {
  const { active: s, analysis: { status: r, ranking: t } } = useWorkspace();
  const top = t?.discriminating ? t.rows.filter(a => a.rank === 1) : [];
  const next = !r.locations || !r.definitions ? '/skenario' : !r.a?.consistent ? '/ahp' : r.missing.length ? '/matriks' : '/topsis';
  const statuses = [
    { label: 'Definisi kriteria', value: r.definitions ? 'Lengkap' : 'Belum valid', detail: `${s.criteria.length} kriteria aktif`, ok: !!r.definitions, Icon: ClipboardList },
    { label: 'Alternatif lokasi', value: r.locations ? 'Valid' : 'Belum valid', detail: `${s.locations.length} alternatif aktif`, ok: !!r.locations, Icon: MapPin },
    { label: 'Konsistensi AHP', value: r.a ? r.a.consistent ? 'Konsisten' : 'Tidak konsisten' : 'Belum dihitung', detail: r.a ? `CR ${num(r.a.cr * 100, 4)}% · batas 10%` : 'Lengkapi perbandingan', ok: !!r.a?.consistent, Icon: Scale },
    { label: 'Matriks keputusan', value: r.missing.length === 0 ? 'Lengkap' : `${r.missing.length} belum valid`, detail: r.missing.length === 0 ? 'Semua nilai terisi dan valid' : 'Periksa nilai kosong atau di luar skala', ok: r.missing.length === 0, Icon: Grid3X3 }
  ];
  const completed = statuses.filter(item => item.ok).length;
  return <>
    <Intro title="Prioritas pemasangan CCTV" body="Pembobotan dan pemeringkatan alternatif menggunakan Flat AHP - TOPSIS" action={<Link className="ws-button ws-primary" href={next}>Buka analisis</Link>} />
    <Steps current="/dashboard" />
    <section className={"summary-banner" + ' ' + styles.focal}>
      <p className="kicker">Skenario aktif: {s.name}</p>
      <h2>{top.length ? top.map(a => a.id).join(' / ') : 'Belum ada prioritas'}</h2>
      <p>{top.length ? top.map(a => a.name).join(' / ') : 'Lengkapi data dan penilaian untuk memperoleh hasil.'}</p>
      <Link className="ws-button ws-outline" href="/skenario">Pilih skenario</Link>
    </section>
    <div className={styles.metrics}>
      <Metric title="Alternatif aktif" n={s.locations.length} sub="Snapshot skenario" />
      <Metric title="Kriteria aktif" n={s.criteria.length} sub="Pembobotan langsung" />
      <Metric title="Consistency Ratio" n={r.a ? num(r.a.cr * 100, 4) + '%' : '—'} sub={r.a?.consistent ? 'Konsisten' : 'Periksa perbandingan'} />
      <Metric title="Prioritas tertinggi" n={top.map(a => a.id).join(' / ') || '—'} sub={t?.discriminating ? 'Ranking tersedia' : 'Belum ada pembeda'} />
    </div>
    {!r.ready && <Notice>Lengkapi definisi, alternatif, penilaian berpasangan yang konsisten dan nilai matriks sebelum menjalankan TOPSIS.</Notice>}
    <div className={styles.overview}>
      <Card title="Bobot kriteria" sub="Principal eigenvector · Flat AHP">
        <div className={styles.weights}>
          {r.a ? s.criteria.map((c, i) => <div className={styles.weight} key={c.id}>
            <div className={styles.weightLabel}>
              <span className={styles.code}>{c.id}</span>
              <span>{c.name}</span>
              <strong className="mono">{num(r.a!.weights[i] * 100, 2)}%</strong>
            </div>
            <div className={styles.weightTrack} aria-hidden="true">
              <span style={{ width: r.a!.weights[i] * 100 + '%' }} />
            </div>
          </div>) : <p className="ws-help">Perbandingan belum lengkap.</p>}
        </div>
        <div className={styles.action}><Next href="/ahp">Lihat pembobotan</Next></div>
      </Card>
      <Card title="Status analisis" sub="Validasi sebelum pemeringkatan">
        <div className={styles.progress}>
          <div><strong>{r.ready ? 'Siap dihitung' : 'Perlu dilengkapi'}</strong><span className="mono">{completed}/4</span></div>
          <div className={styles.progressTrack} role="progressbar" aria-label="Kelengkapan pemeriksaan" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={4}>
            <span style={{ width: `${completed * 25}%` }} />
          </div>
        </div>
        <div className={styles.status}>
          {statuses.map(({ label, value, detail, ok, Icon }) => <div className={styles.statusItem} key={label}>
            <div className={styles.statusTop}><span className={styles.statusIcon}><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>{ok ? <CheckCircle2 size={18} className={styles.valid} aria-label="Valid" /> : <AlertCircle size={18} className={styles.invalid} aria-label="Perlu diperiksa" />}</div>
            <small>{label}</small>
            <strong>{value}</strong>
            <p>{detail}</p>
          </div>)}
        </div>
        <div className={styles.action}><Next href={next}>{r.ready ? 'Lihat hasil TOPSIS' : 'Lanjutkan analisis'}</Next></div>
      </Card>
    </div>
    <PriorityMap locations={s.locations} ranking={t?.discriminating ? t.rows : []} />
    <div className={styles.ranking}>
      <Card title="Ranking prioritas" sub="Skor relatif terhadap skenario, bukan probabilitas kriminalitas.">
        <Ranking result={t} compact />
        {t && !t.discriminating && <Notice>Seluruh alternatif tidak terbedakan. Tidak ada prioritas tunggal.</Notice>}
        <div className={styles.action}><Next href="/topsis">Lihat perhitungan TOPSIS</Next></div>
      </Card>
    </div>
    <p className="ws-help">Data yang digunakan merupakan data ilustratif untuk keperluan simulasi.</p>
  </>;
}
