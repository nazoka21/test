export interface SceneOption {
  say: string; // the phrase the child should say (also the pronunciation target)
  emoji: string; // visual hint — no translation, Zero-Russian policy
  keywords: string[]; // used to detect which branch the child chose
  reply: string; // character reaction
  next: string | "end";
}

export interface Scene {
  id: string;
  line: string; // what the character says (1–2 short sentences)
  visual: string; // big emoji scene picture
  options: SceneOption[];
}

export interface World {
  id: string;
  title: string;
  emoji: string;
  character: { name: string; emoji: string };
  theme: { from: string; to: string; accent: string }; // tailwind gradient classes
  sticker: { id: string; emoji: string; name: string };
  start: string;
  scenes: Record<string, Scene>;
}

export interface SoundTarget {
  id: string;
  ipa: string;
  label: string;
  tip: string; // simple English articulation tip
  tipEmoji: string;
  sticker: { id: string; emoji: string; name: string };
  items: { text: string; emoji: string }[];
}
