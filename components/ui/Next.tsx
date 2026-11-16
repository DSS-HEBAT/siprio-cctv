import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

export function Next({ href, children = 'Lanjutkan' }: {
  href: string;
  children?: ReactNode;
}) {
  return <Link className="ws-button ws-primary" href={href}>
    {children}
    <ArrowRight size={16} />
  </Link>;
}
