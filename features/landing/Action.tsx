import { ArrowUpRight } from 'lucide-react';

export function Action({ href, label, kind = 'primary' }: {
  href: string;
  label: string;
  kind?: 'primary' | 'line';
}) {
  return <a className={`pw-button pw-squircle ${kind}`} href={href}>
    {label}
    <span className="icon-chip">
      <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
    </span>
  </a>;
}
