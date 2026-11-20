/** Generic AHP–TOPSIS engine, not a validated transcription of the research. */
export type Criterion = {
  id: string;
  name: string;
  kind: 'benefit' | 'cost' | null;
  unit: string;
  definition: string;
  min: number | null;
  max: number | null;
  ordinal?: boolean;
  source?: string;
};
export type Candidate = {
  id: string;
  name: string;
  group: 'Utama' | 'Cadangan' | 'Custom';
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  notes: string;
  scores: Record<string, number | null>;
  source?: string;
};
export type Scenario = {
  id: string;
  name: string;
  locations: Candidate[];
  criteria: Criterion[];
  pairs: Record<string, number>;
  scores: Record<string, number | null>;
  updated: string;
  weightSource?: string;
};
export type Workspace = {
  version: 50;
  locations: Candidate[];
  criteria: Criterion[];
  scenarios: Scenario[];
  active: string;
  nextA: number;
  nextC: number;
};
