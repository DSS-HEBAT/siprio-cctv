'use client';

import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, LatLngTuple } from 'leaflet';
import type { Candidate } from '@/lib/dss/types';
import { readCoordinates } from '@/lib/spatial/coordinates';
import { Card } from '@/components/ui/Card';
import styles from './PriorityMap.module.css';

type RankedLocation = { id: string; rank: number; score: number };

export function PriorityMap({ locations, ranking }: {
  locations: Candidate[];
  ranking: RankedLocation[];
}) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const count = locations.filter(a => readCoordinates(a.latitude, a.longitude)).length;

  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | undefined;

    async function drawMap() {
      const L = await import('leaflet');
      if (cancelled || !container.current) return;
      map = L.map(container.current, { scrollWheelZoom: false }).setView([-6.934, 107.775], 14);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      const bounds: LatLngTuple[] = [];
      for (const location of locations) {
        const coords = readCoordinates(location.latitude, location.longitude);
        if (!coords) continue;
        const position: LatLngTuple = [coords.latitude, coords.longitude];
        const result = ranking.find(row => row.id === location.id);
        const marker = document.createElement('span');
        marker.className = result?.rank === 1 ? styles.first : result && result.rank <= 3 ? styles.secondary : styles.other;
        marker.textContent = location.id;

        const popup = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = location.id + ' · ' + location.name;
        popup.append(name);
        const detail = document.createElement('p');
        detail.textContent = result ? `Peringkat ${result.rank} · Skor ${result.score.toFixed(4)}` : 'Peringkat belum tersedia';
        popup.append(detail);

        L.marker(position, {
          icon: L.divIcon({ className: styles.marker, html: marker, iconSize: [34, 34], iconAnchor: [17, 17] }),
          title: location.name,
          alt: location.name
        }).addTo(map).bindPopup(popup);
        bounds.push(position);
      }
      if (bounds.length) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
    }

    setFailed(false);
    drawMap().catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; map?.remove(); };
  }, [locations, ranking]);

  return <Card title="Sebaran lokasi prioritas" sub={`${count} dari ${locations.length} alternatif memiliki koordinat.`}>
    <div className={styles.map} ref={container} aria-label="Peta alternatif lokasi pemasangan CCTV" />
    {failed && <p role="status" className={styles.note}>Peta tidak dapat dimuat. Perhitungan dan ranking tetap tersedia.</p>}
    {!count && <p className={styles.note}>Isi latitude dan longitude di master lokasi, kemudian buat skenario baru.</p>}
    <div className={styles.legend}>
      <span><i className={styles.first} />Peringkat 1</span>
      <span><i className={styles.secondary} />Peringkat 2–3</span>
      <span><i className={styles.other} />Lainnya / belum dihitung</span>
    </div>
  </Card>;
}
