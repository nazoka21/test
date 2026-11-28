/**
 * Informal / imprecise expressions → professional AML/CFT phrasing, plus common
 * L1-interference errors (Russian-speaking professionals). Used by Post-Call Analytics.
 */
export interface PhraseRule {
  pattern: RegExp;
  suggestion: string;
  kind: "terminology" | "register" | "grammar";
  note: string;
}

export const PHRASE_RULES: PhraseRule[] = [
  { pattern: /\bcheck(ing|ed)? (the |our |a )?(client|customer)s?\b/i, suggestion: "conduct customer due diligence (CDD) on the customer", kind: "terminology", note: "“Check” is vague; CDD is the R.10 term." },
  { pattern: /\bdirty money\b/i, suggestion: "proceeds of crime / illicit funds", kind: "terminology", note: "Use legal terminology in professional settings." },
  { pattern: /\b(real|main|true) owners?\b|\bbig boss\b/i, suggestion: "ultimate beneficial owner (UBO)", kind: "terminology", note: "R.24 term for the natural person who owns or controls." },
  { pattern: /\bpoliticians?\b/i, suggestion: "politically exposed person (PEP)", kind: "terminology", note: "R.12 covers a defined category, broader than “politicians”." },
  { pattern: /\bcrypto (company|companies|exchange|exchanges)\b/i, suggestion: "virtual asset service provider (VASP)", kind: "terminology", note: "FATF term under R.15." },
  { pattern: /\breport(ed)? (it )?to (the )?police\b/i, suggestion: "file a suspicious transaction report (STR) with the FIU", kind: "terminology", note: "Under R.20, reports go to the FIU, not the police." },
  { pattern: /\bsuspicious (stuff|things)\b/i, suggestion: "red flags / suspicious activity", kind: "terminology", note: "Precise risk vocabulary." },
  { pattern: /\bwatch(ing)? (the )?(transactions|clients|customers)\b/i, suggestion: "conduct ongoing monitoring of transactions", kind: "terminology", note: "R.10 term." },
  { pattern: /\bpaperwork\b/i, suggestion: "documentation / supporting documents", kind: "register", note: "More formal register." },
  { pattern: /\bsend(ing)? money\b/i, suggestion: "execute a wire transfer / remit funds", kind: "register", note: "Banking register." },
  { pattern: /\bthe rules\b/i, suggestion: "the regulatory requirements", kind: "register", note: "Be specific about the framework." },
  { pattern: /\b(gonna|wanna|gotta)\b/i, suggestion: "going to / want to / have to", kind: "register", note: "Avoid colloquial contractions in regulatory dialogue." },
  { pattern: /\byeah\b/i, suggestion: "Yes / That's correct", kind: "register", note: "Too informal for a regulator or partner call." },
  { pattern: /\b(stuff|things like that)\b/i, suggestion: "measures / elements / controls", kind: "register", note: "Replace vague nouns with precise ones." },
  { pattern: /\bno problem\b/i, suggestion: "Certainly / Of course", kind: "register", note: "More professional acknowledgement." },
  { pattern: /\ba lot of\b/i, suggestion: "a significant number / volume of", kind: "register", note: "Quantify or use formal quantifiers." },
  { pattern: /\binformations\b/i, suggestion: "information", kind: "grammar", note: "Uncountable noun — no plural." },
  { pattern: /\badvices\b/i, suggestion: "advice / recommendations", kind: "grammar", note: "Uncountable noun." },
  { pattern: /\bevidences\b/i, suggestion: "evidence", kind: "grammar", note: "Uncountable noun." },
  { pattern: /\baccording to me\b/i, suggestion: "in my view / in our assessment", kind: "grammar", note: "Calque; not idiomatic in English." },
  { pattern: /\bdiscuss about\b/i, suggestion: "discuss", kind: "grammar", note: "“Discuss” takes a direct object." },
  { pattern: /\bdepends? of\b/i, suggestion: "depend(s) on", kind: "grammar", note: "Preposition: depend on." },
  { pattern: /\bmake (a )?control\b/i, suggestion: "carry out a check / perform a control", kind: "grammar", note: "Collocation: carry out / perform." },
  { pattern: /\bsince (\d+|two|three|several) (years|months)\b/i, suggestion: "for … years/months", kind: "grammar", note: "Use “for” with a period, “since” with a point in time." },
  { pattern: /\bmore (better|stronger|higher)\b/i, suggestion: "better / stronger / higher", kind: "grammar", note: "Double comparative." },
  { pattern: /\bin the same time\b/i, suggestion: "at the same time", kind: "grammar", note: "Fixed expression." },
];

export const FILLERS = ["um", "uh", "er", "erm", "like", "you know", "basically", "actually", "kind of", "sort of"];
