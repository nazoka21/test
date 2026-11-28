import type { SoundTarget } from "./types";

export const SOUNDS: SoundTarget[] = [
  {
    id: "th-voiceless", ipa: "/θ/", label: "th (think)",
    tip: "Tongue between your teeth. Blow air softly!", tipEmoji: "👅💨",
    sticker: { id: "sticker-snake", emoji: "🐍", name: "Soft TH" },
    items: [
      { text: "think", emoji: "💭" }, { text: "three", emoji: "3️⃣" },
      { text: "thank you", emoji: "🙏" }, { text: "Three thin things", emoji: "🥢" },
    ],
  },
  {
    id: "th-voiced", ipa: "/ð/", label: "th (this)",
    tip: "Tongue between your teeth. Make it buzz!", tipEmoji: "👅🐝",
    sticker: { id: "sticker-bee", emoji: "🐝", name: "Buzzy TH" },
    items: [
      { text: "this", emoji: "👉" }, { text: "mother", emoji: "👩" },
      { text: "brother", emoji: "👦" }, { text: "This is my brother", emoji: "👨‍👦" },
    ],
  },
  {
    id: "r", ipa: "/r/", label: "r (red)",
    tip: "Round lips. Tongue goes back. Do not touch the top!", tipEmoji: "😗↩️",
    sticker: { id: "sticker-tiger", emoji: "🐯", name: "Roar R" },
    items: [
      { text: "red", emoji: "🔴" }, { text: "rabbit", emoji: "🐰" },
      { text: "rainbow", emoji: "🌈" }, { text: "Red rabbits run", emoji: "🏃" },
    ],
  },
  {
    id: "w", ipa: "/w/", label: "w (water)",
    tip: "Make a small circle with your lips, then open!", tipEmoji: "😗➡️😮",
    sticker: { id: "sticker-whale", emoji: "🐳", name: "Wavy W" },
    items: [
      { text: "water", emoji: "💧" }, { text: "window", emoji: "🪟" },
      { text: "wolf", emoji: "🐺" }, { text: "We want water", emoji: "🥤" },
    ],
  },
  {
    id: "ae", ipa: "/æ/", label: "a (cat)",
    tip: "Open your mouth wide, like a big smile!", tipEmoji: "😃",
    sticker: { id: "sticker-cat", emoji: "🐈", name: "Happy A" },
    items: [
      { text: "cat", emoji: "🐱" }, { text: "apple", emoji: "🍎" },
      { text: "happy", emoji: "😊" }, { text: "A black cat", emoji: "🐈‍⬛" },
    ],
  },
];

export const MASTERY_STARS = 4; // every item must reach this to unlock the sound's sticker
