'use client';
import { usePathname } from 'next/navigation';
import { useWorkspace } from './store';
import { WorkspaceNavbar } from './WorkspaceNavbar';
export function WorkspaceShell({ children }: {
  children: React.ReactNode;
}) {
  const { storage, ready } = useWorkspace();
  const path = usePathname();
  return <div className="ws ws-horizontal" data-surface="paper">
    <a className="skip-link" href="#workspace-main">Lewati ke konten</a>
    <WorkspaceNavbar key={path} />
    <div className="ws-body">
      {ready && storage !== 'Tersimpan di browser' && <div className="ws-top">
        <span className="ws-storage" role="alert">{storage}</span>
      </div>}
      <main id="workspace-main" className="ws-main">
        {ready ? children : <p>Memuat workspace…</p>}
      </main>
      <footer className="ws-bottom">
        <span>SiPrioCCTV · Jatinangor</span>
      </footer>
    </div>
  </div>;
}
