import type { ReactNode } from 'react';

export function Table({ children }: {
  children: ReactNode;
}) {
  return <div className="ws-table-scroll" tabIndex={0} aria-label="Tabel dapat digulir">
    <table className="ws-table">
      {children}
    </table>
  </div>;
}
