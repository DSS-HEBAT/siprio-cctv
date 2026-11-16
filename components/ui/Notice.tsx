import type { ReactNode } from 'react';
import { Info } from 'lucide-react';

export function Notice({ children }: {
  children: ReactNode;
}) {
  return <div className="ws-notice">
    <Info size={19} className="shrink-0" />
    <div>
      {children}
    </div>
  </div>;
}
