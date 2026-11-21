'use client';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace/store';
import { LocationEditor } from '@/components/workspace/location-editor';
import { googleMapsSearch, readCoordinates } from '@/lib/spatial/coordinates';
import { emptyCandidate } from '@/lib/dss/scenario';
import { type Candidate } from '@/lib/dss/types';
import { Intro } from '@/components/ui/Intro';
import { Card } from '@/components/ui/Card';
import { Next } from '@/components/ui/Next';
import { Table } from '@/components/ui/Table';
export function MasterLocations() {
  const { data, setData } = useWorkspace();
  const [q, setQ] = useState(''), [group, setGroup] = useState('all'), [edit, setEdit] = useState<Candidate | null>(null);
  const rows = data.locations.filter(a => (group === 'all' || a.group === group) && `${a.id} ${a.name} ${a.address}`.toLowerCase().includes(q.toLowerCase()));
  const primaryCount = data.locations.filter(a => a.group === 'Utama').length;
  const reserveCount = data.locations.filter(a => a.group === 'Cadangan').length;
  const customCount = data.locations.filter(a => a.group === 'Custom').length;
  function save(clean: Candidate) {
    setData(d => ({
      ...d,
      locations: d.locations.some(a => a.id === clean.id) ? d.locations.map(a => a.id === clean.id ? clean : a) : [...d.locations, clean],
      nextA: Math.max(d.nextA, Number(clean.id.slice(1)) + 1)
    }));
    setEdit(null);
  }
  return <>
    <Intro
      title="Kandidat lokasi"
      action={<button className="ws-button ws-primary" onClick={() => setEdit(emptyCandidate(`A${data.nextA}`))}>Tambah lokasi</button>}
    />
    {edit && <LocationEditor
      key={edit.id}
      candidate={edit}
      criteria={data.criteria}
      onSave={save}
      onClose={() => setEdit(null)}
    />}
    <section className="summary-banner">
      <h2>{data.locations.length} lokasi</h2>
      <p>{primaryCount} lokasi utama, {reserveCount} lokasi cadangan{customCount > 0 ? `, ${customCount} lokasi custom` : ''}</p>
    </section>
    <Card title="Inventaris alternatif" sub={`Total: ${data.locations.length} lokasi`}>
      <div className="ws-filters">
        <label className="ws-search">
          <input
            aria-label="Cari lokasi"
            placeholder="Cari kode, nama atau alamat…"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </label>
        <select aria-label="Kategori" value={group} onChange={e => setGroup(e.target.value)}>
          {[['all', 'Semua kategori'], ['Utama', 'Utama'], ['Cadangan', 'Cadangan'], ['Custom', 'Custom']].map(([v, n]) => <option key={v} value={v}>
            {n}
          </option>)}
        </select>
      </div>
      <Table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama lokasi</th>
            <th>Kategori</th>
            <th>Alamat</th>
            <th>Koordinat</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(a => <tr key={a.id}>
            <th className="mono">
              {a.id}
            </th>
            <td>
              {a.name || 'Belum diisi'}
            </td>
            <td>
              <span className="location-category">
                {a.group}
              </span>
            </td>
            <td>
              {a.address || '—'}
            </td>
            <td>
              {readCoordinates(a.latitude, a.longitude) ? <a className="mono text-action" href={googleMapsSearch(`${a.latitude},${a.longitude}`)} target="_blank" rel="noopener noreferrer" title="Buka koordinat di Google Maps">{a.latitude?.toFixed(5)}, {a.longitude?.toFixed(5)}</a> : 'Belum diisi'}
            </td>
            <td>
              <div className="ws-actions">
                <button className="text-action" onClick={() => {
                  setEdit(structuredClone(a));
                }}>Edit</button>
                {Number(a.id.slice(1)) > 13 && <button className="text-action" onClick={() => {
                  if (window.confirm(`Hapus ${a.id} dari master? Snapshot skenario tetap tersimpan.`))
                    setData(d => ({ ...d, locations: d.locations.filter(x => x.id !== a.id) }));
                }}>Hapus</button>}
              </div>
            </td>
          </tr>)}
        </tbody>
      </Table>
      {!rows.length && <p className="ws-empty">Tidak ada lokasi yang cocok.</p>}
    </Card>
    <Next href="/kriteria">Kelola kriteria</Next>
  </>;
}
