import { Action } from './Action';

export function SiteFooter({ dashboardHref }: { dashboardHref: string }) {
  return <footer id="footer" data-surface="sky" className="footer">
      <div className="container footer-inner">
        <div>
          <p className="kicker">SiPrioCCTV</p>
          <h2>Bandingkan lokasi sebelum menentukan prioritas pemasangan.</h2>
          <Action href={dashboardHref} label="Mulai analisis" />
        </div>
        <div className="footer-links">
          <div>
            <p>Tentang penelitian</p>
            <a href="#konteks" className="line-link">Konteks</a>
            <a href="#sistem" className="line-link">Sistem</a>
            <a href="#metode" className="line-link">Metode</a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 SiPrioCCTV</span>
      </div>
    </footer>;
}
