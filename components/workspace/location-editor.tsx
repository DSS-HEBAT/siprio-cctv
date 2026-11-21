'use client';
import { useState, type FormEvent } from 'react';
import { Dialog } from './dialog';
import { ExternalLink } from 'lucide-react';
import { googleMapsSearch, validCoordinates } from '@/lib/spatial/coordinates';
import styles from './location-editor.module.css';
import { validScore } from '@/lib/dss/validation';
import { type Candidate, type Criterion } from '@/lib/dss/types';
const val = (s: string) => s.trim() === '' ? null : Number(s);
export function LocationEditor({ candidate, criteria, onSave, onClose }: {
  candidate: Candidate;
  criteria: Criterion[];
  onSave: (a: Candidate) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(() => structuredClone(candidate)), [tab, setTab] = useState<'info' | 'scores'>('info'), [error, setError] = useState('');
  const dirty = JSON.stringify(candidate) !== JSON.stringify(draft);
  function close() {
    if (!dirty || window.confirm('Buang perubahan yang belum disimpan?'))
      onClose();
  }
  function save(e: FormEvent) {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Nama lokasi wajib diisi.');
      setTab('info');
      return;
    }
    if (!validCoordinates(draft.latitude, draft.longitude)) {
      setError('Isi kedua koordinat dengan latitude -90 sampai 90 dan longitude -180 sampai 180, atau kosongkan keduanya.');
      setTab('info');
      return;
    }
    if (criteria.some(c => draft.scores[c.id] != null && !validScore(draft.scores[c.id], c))) {
      setError('Periksa nilai kriteria sesuai satuan dan skala.');
      setTab('scores');
      return;
    }
    onSave({
      ...draft,
      name: draft.name.trim(),
      source: 'Input pengguna · belum diverifikasi'
    });
  }
  return <Dialog
    title={`${candidate.source ? 'Edit' : 'Tambah'} lokasi: ${candidate.id}`}
    onClose={onClose}
    dirty={dirty}
  >
    <form className="ws-fields" onSubmit={save} noValidate>
      <div className="dialog-tabs" role="group" aria-label="Bagian form">
        {([['info', 'Informasi'], ['scores', 'Kriteria']] as const).map(([id, n]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
          {n}
        </button>)}
      </div>
      {tab === 'info' ? <div className="ws-form-grid">
        <label>Nama lokasi<input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
        </label>
        <label>Kategori<select
          disabled={Number(draft.id.slice(1)) <= 13}
          value={draft.group}
          onChange={e => setDraft({ ...draft, group: e.target.value as Candidate['group'] })}
        >
          {['Utama', 'Cadangan', 'Custom'].map(x => <option key={x}>
            {x}
          </option>)}
        </select>
        </label>
        <label>Desa / alamat<input value={draft.address} onChange={e => setDraft({ ...draft, address: e.target.value })} />
        </label>
        <div className={styles.coordinates}>
          <div className={styles.heading}>
            <strong>Koordinat lokasi (opsional)</strong>
            <a href={googleMapsSearch([draft.name.trim(), draft.address.trim(), 'Jatinangor, Sumedang'].filter(Boolean).join(', '))} target="_blank" rel="noopener noreferrer">Cari di Google Maps <ExternalLink size={14} aria-hidden="true" /></a>
          </div>
          <p>Cari lokasi, klik kanan pada titik yang diinginkan, lalu salin latitude dan longitude ke kolom berikut.</p>
          <div className={styles.fields}>
            <label>Latitude<input type="number" step="any" min="-90" max="90" placeholder="-6.93360" value={draft.latitude ?? ''} onChange={e => setDraft({ ...draft, latitude: val(e.target.value) })} /></label>
            <label>Longitude<input type="number" step="any" min="-180" max="180" placeholder="107.77830" value={draft.longitude ?? ''} onChange={e => setDraft({ ...draft, longitude: val(e.target.value) })} /></label>
          </div>
          <p>Koordinat hanya untuk peta. Buat skenario baru agar perubahan tampil di overview.</p>
        </div>
        <label>Catatan lokasi<textarea value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} />
        </label>
      </div> : <div className="editor-scores">
        <p className="ws-help">Kosong berarti belum diketahui, bukan nol.</p>
        {criteria.map(c => <label key={c.id}>
          <span>
            <strong>
              {c.id} · {c.name}
            </strong>
            <small>
              {c.unit} · {c.min ?? '—'} sampai {c.max ?? 'tanpa batas'}
            </small>
          </span>
          <input
            aria-label={c.id + ' ' + c.name}
            type="number"
            step={c.ordinal ? '1' : 'any'}
            value={draft.scores[c.id] ?? ''}
            onChange={e => setDraft({ ...draft, scores: { ...draft.scores, [c.id]: val(e.target.value) } })}
          />
        </label>)}
      </div>}
      {error && <p className="validation-alert" role="alert">
        {error}
      </p>}
      <div className="dialog-actions">
        <button type="button" className="ws-button ws-outline" onClick={close}>Batal</button>
        <button type="submit" className="ws-button ws-primary">Simpan lokasi</button>
      </div>
    </form>
  </Dialog>;
}
