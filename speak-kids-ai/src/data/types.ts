export type SoundId = "th-voiceless" | "th-voiced" | "r" | "w" | "ae";

export interface SceneOption {
  say: string; // phrase the child says to move the story (built on the scene's chunk)
  emoji: string; // visual hint — no translation (Zero-Russian policy)
  keywords: string[]; // detect which branch the child chose
  reply: string; // character reacts to the MEANING
  next: string | "end";
}

export interface Scene {
  id: string;
  line: string; // 1. story hook: character line, 1–2 short sentences
  visual: string; // big emoji picture of the situation
  /** 2–3. model phrase (3–6 words) for listening + shadowing */
  model: { phrase: string; focus?: SoundId };
  chunk: string; // reusable speech pattern, e.g. "Can I have …?"
  options: SceneOption[]; // 4. speech action
  /** safe-error humour: what the character "brings" when it misunderstands */
  oops: { emoji: string; line: string };
}

export interface FreeQuestion {
  q: string;
  visual: string;
  hint: string; // pattern shown as a picture-card hint, e.g. "I like …"
}

export interface World {
  id: string;
  title: string;
  emoji: string;
  character: { name: string; emoji: string };
  theme: { from: string; to: string; accent: string };
  sticker: { id: string; emoji: string; name: string };
  start: string;
  scenes: Record<string, Scene>;
  freeTalk: FreeQuestion[]; // 6. free mini-scene, no script
}

export interface SoundTarget {
  id: SoundId;
  ipa: string;
  label: string;
  image: string; // memorable image for the sound ("wind", "bee", "tiger"…)
  tip: string; // simple English articulation tip
  tipEmoji: string;
  sticker: { id: string; emoji: string; name: string };
  items: { text: string; emoji: string }[];
}
