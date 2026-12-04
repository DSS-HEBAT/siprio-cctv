'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Cctv } from 'lucide-react';
const links = [['Konteks', '#konteks'], ['Sistem', '#sistem'], ['Metode', '#metode']];
export function SiteHeader({ dashboardHref }: {
  dashboardHref: string;
}) {
  const [open, setOpen] = useState(false), [scrolled, setScrolled] = useState(false), [paper, setPaper] = useState(false);
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 20);
      const sheet = document.getElementById('sistem');
      setPaper(!!sheet && sheet.getBoundingClientRect().top < 68 && (document.getElementById('footer')?.getBoundingClientRect().top ?? Infinity) > 68);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape')
        setOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${paper ? 'is-paper' : ''}`}>
    <div className="nav-inner">
      <a href="#top" className="brand" onClick={() => setOpen(false)}>
        <Cctv size={27} strokeWidth={1.8} aria-hidden="true" />SiPrioCCTV<span className="brand-period">.</span>
      </a>
      <button
        className="mobile-menu"
        type="button"
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen(v => !v)}
      >
        {open ? 'Tutup' : 'Menu'}
      </button>
      <nav
        id="main-nav"
        aria-label="Navigasi utama"
        className={open ? 'nav-links is-open' : 'nav-links'}
      >
        {links.map(([label, href]) => <a key={href} className="line-link" href={href} onClick={() => setOpen(false)}>
          {label}
        </a>)}
        <a className="nav-cta" href={dashboardHref}>Buka dashboard <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </nav>
    </div>
  </header>;
}
