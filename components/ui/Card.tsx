import type { ReactNode } from 'react';

export function Card({ title, children, sub }: {
  title: string;
  children: ReactNode;
  sub?: string;
}) {
  return <section className="ws-card">
    <div className="ws-card-heading">
      <h2>
        {title}
      </h2>
      {sub && <p>
        {sub}
      </p>}
    </div>
    {children}
  </section>;
}
