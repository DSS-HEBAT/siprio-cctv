import 'leaflet/dist/leaflet.css';
import { WorkspaceShell } from '@/components/workspace/shell';
import { WorkspaceProvider } from '@/components/workspace/store';

export default function Layout({ children }: {
  children: React.ReactNode;
}) {
  return <WorkspaceProvider>
    <WorkspaceShell>{children}</WorkspaceShell>
  </WorkspaceProvider>;
}
