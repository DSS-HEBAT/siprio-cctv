import { MapPin } from 'lucide-react';

export function ResearchContext() {
  return <section id="konteks" className="statement-section" data-surface="sky">
        <div className="container">
          <p className="kicker">01 / Konteks</p>
          <p className="context-description">Aktivitas mahasiswa di Jatinangor berlangsung hingga malam hari, termasuk di jalan dan gang sekitar indekos. <span>Kondisi penerangan, riwayat kerawanan, aktivitas masyarakat pada malam hari, dan kepadatan hunian menjadi beberapa pertimbangan dalam menentukan prioritas pemasangan CCTV.</span>
          </p>
          <div className="context-note">
            <MapPin size={18} aria-hidden="true" /> Kecamatan Jatinangor · Kabupaten Sumedang, Jawa Barat</div>
        </div>
      </section>;
}
