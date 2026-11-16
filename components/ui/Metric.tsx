import type { ReactNode } from 'react';

export function Metric({ title, n, sub }: {
  title: string;
  n: ReactNode;
  sub: string;
}) {
  return <div className="ws-metric">
    <p>
      {title}
    </p>
    <span className="mono">
      {n}
    </span>
    <small>
      {sub}
    </small>
  </div>;
}
