'use client';
import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { initial } from '@/lib/dss/presets';
import { readWorkspace } from '@/lib/dss/workspace-validation';
import { type Workspace, type Scenario } from '@/lib/dss/types';
import { analyzeScenario } from '@/lib/dss/topsis';
const storageKey = 'siprio-v50-local';
const Context = createContext<{
  data: Workspace;
  setData: Dispatch<SetStateAction<Workspace>>;
  active: Scenario;
  analysis: ReturnType<typeof analyzeScenario>;
  update: (fn: (s: Scenario) => Scenario) => void;
  storage: string;
  ready: boolean;
} | null>(null);
export function WorkspaceProvider({ children }: {
  children: React.ReactNode;
}) {
  const [data, setData] = useState(initial), [ready, setReady] = useState(false), [storage, setStorage] = useState('Memuat…');
  useEffect(() => {
    try {
      const r = localStorage.getItem(storageKey) ?? localStorage.getItem('siprio-v31-local-v1');
      if (r) {
        const p: unknown = JSON.parse(r);
        const workspace = readWorkspace(p);
        if (workspace) setData(workspace);
        else throw new Error('Format workspace tidak didukung');
      }
      setStorage('Tersimpan di browser');
    }
    catch {
      setStorage('Penyimpanan tidak tersedia');
    }
    finally {
      setReady(true);
    }
  }, []);
  useEffect(() => {
    if (!ready)
      return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setStorage('Tersimpan di browser');
    }
    catch {
      setStorage('Gagal menyimpan di browser');
    }
  }, [data, ready]);
  const active = data.scenarios.find(s => s.id === data.active)!;
  const analysis = useMemo(() => analyzeScenario(active), [active]);
  function update(fn: (s: Scenario) => Scenario) {
    setData(d => ({ ...d, scenarios: d.scenarios.map(s => s.id === d.active ? { ...fn(s), updated: new Date().toISOString() } : s) }));
  }
  return <Context.Provider value={{ data, setData, active, analysis, update, storage, ready }}>
    {children}
  </Context.Provider>;
}
export function useWorkspace() {
  const c = useContext(Context);
  if (!c)
    throw new Error('WorkspaceProvider required');
  return c;
}
