'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Cctv } from 'lucide-react';
import { modules } from '@/lib/navigation';
import styles from './WorkspaceNavbar.module.css';

const groups = [
  { label: 'Data Master', paths: ['/lokasi', '/kriteria'] },
  { label: 'Analisis DSS', paths: ['/skenario', '/ahp', '/matriks', '/topsis'] }
];

export function WorkspaceNavbar() {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(null);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        const button = header.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]');
        setOpen(null);
        button?.focus();
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  function directLink(href: string, label: string) {
    return <Link className={styles.link} href={href} aria-current={path === href ? 'page' : undefined}
      onClick={() => setOpen(null)}>{label}</Link>;
  }

  return <header ref={header} className="hnav">
    <div className="hnav-inner">
      <Link href="/" className="brand" onClick={() => setOpen(null)}>
        <Cctv size={26} strokeWidth={1.7} aria-hidden="true" />SiPrioCCTV<span className="brand-period">.</span>
      </Link>
      <nav className={styles.nav} aria-label="Navigasi utama">
        {directLink('/dashboard', 'Overview')}
        {groups.map((group, i) => {
          const expanded = open === group.label;
          return <div className={styles.group} key={group.label}>
            <button type="button" className={styles.link} data-active={group.paths.includes(path)}
              aria-expanded={expanded} aria-controls={`workspace-nav-${i}`}
              onClick={() => setOpen(expanded ? null : group.label)}>
              {group.label}<ChevronDown size={15} aria-hidden="true" />
            </button>
            <div id={`workspace-nav-${i}`} className={styles.dropdown} hidden={!expanded}>
              {modules.filter(item => group.paths.includes(item.href)).map(item =>
                <Link key={item.href} href={item.href} aria-current={path === item.href ? 'page' : undefined}
                  onClick={() => setOpen(null)}>{item.label}</Link>)}
            </div>
          </div>;
        })}
        {directLink('/laporan', 'Laporan')}
      </nav>
    </div>
  </header>;
}
