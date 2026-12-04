import { ArrowDown } from 'lucide-react';
import { HeroPhoto } from './HeroPhoto';
import { Action } from './Action';

export function Hero({ dashboardHref }: { dashboardHref: string }) {
  return <section id="top" data-surface="sky" className="hero">
        <div className="hero-copy">
          <p className="kicker">Sistem pendukung keputusan · Jatinangor</p>
          <h1>Di mana CCTV perlu<br />
            {' '}dipasang lebih dulu?</h1>
          <p className="hero-lede">SiPrioCCTV membantu menentukan prioritas pemasangan CCTV di permukiman mahasiswa Jatinangor menggunakan metode Flat AHP dan TOPSIS.</p>
          <div className="hero-actions">
            <Action href={dashboardHref} label="Buka dashboard" />
            <Action href="#metode" label="Pelajari metode" kind="line" />
          </div>
        </div>
        <HeroPhoto />
        <a href="#konteks" className="scroll-link line-link">Latar belakang penelitian <ArrowDown size={16} aria-hidden="true" />
        </a>
      </section>;
}
