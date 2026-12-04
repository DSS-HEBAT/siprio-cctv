import { SiteHeader } from '@/features/landing/SiteHeader';
import { Hero } from '@/features/landing/Hero';
import { ResearchContext } from '@/features/landing/ResearchContext';
import { SystemFeatures } from '@/features/landing/SystemFeatures';
import { MethodWorkflow } from '@/features/landing/MethodWorkflow';
import { SiteFooter } from '@/features/landing/SiteFooter';

const dashboardHref = process.env.NEXT_PUBLIC_DASHBOARD_URL || '/dashboard';

export default function Page() {
  return <>
    <a className="skip-link" href="#main">Lewati ke konten</a>
    <SiteHeader dashboardHref={dashboardHref} />
    <main id="main">
      <Hero dashboardHref={dashboardHref} />
      <ResearchContext />
      <div id="sistem" className="paper-sheet" data-surface="paper">
        <SystemFeatures />
        <MethodWorkflow />
      </div>
    </main>
    <SiteFooter dashboardHref={dashboardHref} />
  </>;
}
