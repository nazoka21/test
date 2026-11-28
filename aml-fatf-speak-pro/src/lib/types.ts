export type Difficulty = "standard" | "strict";

export interface ChatMessage {
  id: string;
  role: "counterpart" | "user";
  text: string;
  turnIndex: number;
  kind?: "prompt" | "probe" | "closing";
  durationMs?: number; // voice answers only
  viaVoice?: boolean;
  confidence?: number;
}

export interface Correction {
  original: string;
  suggestion: string;
  kind: "terminology" | "register" | "grammar";
  note: string;
}

export interface TurnAnalysis {
  turnIndex: number;
  question: string;
  answer: string;
  covered: { id: string; label: string; rec: string }[];
  missed: { id: string; label: string; rec: string; rationale: string }[];
  corrections: Correction[];
  fillers: number;
  words: number;
  wpm?: number;
}

export interface SessionScores {
  fluency: number; // 0–100
  terminology: number; // 0–100, FATF concept coverage
  register: number; // 0–100, professional register / grammar
  overall: number;
}

export interface SessionAnalysis {
  turns: TurnAnalysis[];
  scores: SessionScores;
  recCoverage: Record<string, { covered: number; total: number }>;
  termsUsed: string[]; // glossary ids actively used
}

export interface Session {
  id: string;
  scenarioId: string;
  difficulty: Difficulty;
  startedAt: string;
  endedAt?: string;
  messages: ChatMessage[];
  hintsUsed: number;
  analysis?: SessionAnalysis;
}
