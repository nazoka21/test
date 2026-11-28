export type RecId = string; // "R.10"

export interface Recommendation {
  id: RecId;
  title: string;
  summary: string;
}

export interface Concept {
  id: string;
  label: string;
  rec: RecId;
  keywords: string[]; // any hit = covered
  rationale: string; // FATF logic explanation shown when missed
}

export interface ScenarioTurn {
  standard: string;
  strict: string;
  probe: string; // strict-mode follow-up when coverage is weak
  concepts: Concept[];
  hint: { terms: string[]; starter: string };
}

export interface Scenario {
  id: string;
  title: string;
  subtitle: string;
  recs: RecId[];
  yourRole: string;
  counterpart: { name: string; title: string; org: string; initials: string };
  brief: string;
  turns: ScenarioTurn[];
  closing: { standard: string; strict: string };
}

export interface GlossaryTerm {
  id: string;
  term: string;
  abbr?: string;
  rec: RecId;
  definition: string;
  example: string;
}
