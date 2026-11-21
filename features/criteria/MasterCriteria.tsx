'use client';
import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/store';
import { Dialog } from '@/components/workspace/dialog';
import { emptyCriterion } from '@/lib/dss/scenario';
import { type Criterion } from '@/lib/dss/types';
import { value } from '@/lib/format';
import { Intro } from '@/components/ui/Intro';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import { Next } from '@/components/ui/Next';
import { Table } from '@/components/ui/Table';
export function MasterCriteria() {
  const { data, setData } = useWorkspace();
  const [edit, setEdit] = useState<Criterion | null>(null), [err, setErr] = useState('');
  function save(e: FormEvent) {
    e.preventDefault();
    if (!edit)
      return;
    if (edit.min !== null && edit.max !== null && edit.min > edit.max) {
      setErr('Batas minimum tidak boleh melebihi maksimum.');
      return;
    }
    if (!edit.name.trim() || !edit.kind || !edit.definition.trim()) {
      setErr('Nama, jenis, dan definisi wajib diisi.');
      return;
    }
    const clean = { ...edit, name: edit.name.trim(), definition: edit.definition.replace(/\s*—\s*/g, ': ') };
    setData(d => ({
      ...d,
      criteria: d.criteria.some(c => c.id === clean.id) ? d.criteria.map(c => c.id === clean.id ? clean : c) : [...d.criteria, clean],
      nextC: Math.max(d.nextC, Number(clean.id.slice(1)) + 1)
    }));
    setEdit(null);
  }
  return <>
    <Intro
      title="Kriteria penilaian"
      action={<button className="ws-button ws-primary" onClick={() => {
        setEdit(emptyCriterion(`C${data.nextC}`));
        setErr('');
      }}>
        <Plus size={17} />Tambah kriteria</button>}
    />
    <Notice>Info: Benefit = nilai tertinggi diutamakan; Cost = nilai terendah diutamakan. Master bisa memiliki banyak kriteria, namun sistem mendukung maksimal 15 kriteria aktif untuk perhitungan AHP.</Notice>
    {edit && <Dialog title={`Definisi ${edit.id}`} onClose={() => setEdit(null)} dirty={true}>
      <form className="ws-fields" onSubmit={save}>
        <div className="ws-form-grid">
          <label>Nama kriteria<input
            required
            value={edit.name}
            onChange={e => setEdit({ ...edit, name: e.target.value })}
          />
          </label>
          <label>Jenis<select
            required
            value={edit.kind ?? ''}
            onChange={e => setEdit({ ...edit, kind: (e.target.value || null) as Criterion['kind'] })}
          >
            <option value="">Pilih jenis</option>
            <option value="benefit">Benefit</option>
            <option value="cost">Cost</option>
          </select>
          </label>
          <label>Skala diskrit<select value={edit.ordinal ? "ordinal" : "continuous"} onChange={e => setEdit({ ...edit, ordinal: e.target.value === "ordinal" })}>
            <option value="continuous">Numerik kontinu</option>
            <option value="ordinal">Bilangan bulat</option>
          </select>
          </label>
          <label>Satuan / skala<input value={edit.unit} onChange={e => setEdit({ ...edit, unit: e.target.value })} />
          </label>
          <label>Definisi dan aturan konversi<textarea
            required
            value={edit.definition}
            onChange={e => setEdit({ ...edit, definition: e.target.value })}
          />
          </label>
          <label>Nilai minimum (opsional)<input
            type="number"
            min="0"
            step="any"
            value={edit.min ?? ''}
            onChange={e => setEdit({ ...edit, min: value(e.target.value) })}
          />
          </label>
          <label>Nilai maksimum (opsional)<input
            type="number"
            min="0"
            step="any"
            value={edit.max ?? ''}
            onChange={e => setEdit({ ...edit, max: value(e.target.value) })}
          />
          </label>
        </div>
        {err && <p role="alert">
          {err}
        </p>}
        <div className="ws-actions">
          <button className="ws-button ws-primary">Simpan definisi</button>
          <button
            type="button"
            className="ws-button ws-outline"
            onClick={() => {
              if (window.confirm("Buang perubahan?"))
                setEdit(null);
            }}
          >Batal</button>
        </div>
      </form>
    </Dialog>}
    <section className="summary-banner">
      <h2>
        {data.criteria.length} kriteria prioritas</h2>
      <p>Nilai setiap kriteria dimasukkan secara manual pada matriks keputusan.</p>
    </section>
    <Card title="Master kriteria">
      <Table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama</th>
            <th>Jenis</th>
            <th>Satuan</th>
            <th>Definisi</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.criteria.map(c => <tr key={c.id}>
            <th className="mono">
              {c.id}
            </th>
            <td>
              {c.name || 'Belum diisi'}
            </td>
            <td>
              <span className="criterion-type">
                {c.kind ?? 'Belum diisi'}
              </span>
            </td>
            <td>
              {c.unit || 'Belum diisi'}
            </td>
            <td className="wrap-cell">
              {c.definition ? c.definition.replace(/\s*—\s*/g, ': ') : 'Belum diisi'}
            </td>
            <td>
              <button className="text-action" onClick={() => {
                setEdit({ ...c, definition: c.definition.replace(/\s*—\s*/g, ': ') });
                setErr('');
              }}>Edit</button>
              {Number(c.id.slice(1)) > 8 && <button className="text-action" onClick={() => {
                if (window.confirm('Hapus kriteria custom dari master? Snapshot tetap tersimpan.'))
                  setData(d => ({ ...d, criteria: d.criteria.filter(x => x.id !== c.id) }));
              }}>Hapus</button>}
            </td>
          </tr>)}
        </tbody>
      </Table>
    </Card>
    <Next href="/skenario">Konfigurasi use case</Next>
  </>;
}
