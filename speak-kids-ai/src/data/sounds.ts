import type { SoundTarget } from "./types";

export const SOUNDS: SoundTarget[] = [
  {
    id: "th-voiceless", ipa: "/θ/", label: "th (think)", image: "🌬️ The wind",
    tip: "Bite your tongue softly. Blow like the wind!", tipEmoji: "👅💨",
    sticker: { id: "sticker-snake", emoji: "🐍", name: "Soft TH" },
    items: [
      { text: "think", emoji: "💭" }, { text: "three", emoji: "3️⃣" },
      { text: "thank you", emoji: "🙏" }, { text: "Three thin things", emoji: "🥢" },
    ],
  },
  {
    id: "th-voiced", ipa: "/ð/", label: "th (this)", image: "🐝 The bee",
    tip: "Bite your tongue softly. Buzz like a bee!", tipEmoji: "👅🐝",
    sticker: { id: "sticker-bee", emoji: "🐝", name: "Buzzy TH" },
    items: [
      { text: "this", emoji: "👉" }, { text: "mother", emoji: "👩" },
      { text: "brother", emoji: "👦" }, { text: "This is my brother", emoji: "👨‍👦" },
    ],
  },
  {
    id: "r", ipa: "/r/", label: "r (red)", image: "🐯 A little tiger",
    tip: "Round lips. Tongue goes back. Growl softly, no touching!", tipEmoji: "😗↩️",
    sticker: { id: "sticker-tiger", emoji: "🐯", name: "Roar R" },
    items: [
      { text: "red", emoji: "🔴" }, { text: "rabbit", emoji: "🐰" },
      { text: "rainbow", emoji: "🌈" }, { text: "Red rabbits run", emoji: "🏃" },
    ],
  },
  {
    id: "w", ipa: "/w/", label: "w (water)", image: "😘 A little kiss",
    tip: "Make a little circle, like a kiss. Then open!", tipEmoji: "😗➡️😮",
    sticker: { id: "sticker-whale", emoji: "🐳", name: "Wavy W" },
    items: [
      { text: "water", emoji: "💧" }, { text: "window", emoji: "🪟" },
      { text: "wolf", emoji: "🐺" }, { text: "We want water", emoji: "🥤" },
    ],
  },
  {
    id: "ae", ipa: "/æ/", label: "a (cat)", image: "🐸 A big frog mouth",
    tip: "Open wide and smile. Say aah like a frog!", tipEmoji: "😃",
    sticker: { id: "sticker-cat", emoji: "🐈", name: "Happy A" },
    items: [
      { text: "cat", emoji: "🐱" }, { text: "apple", emoji: "🍎" },
      { text: "happy", emoji: "😊" }, { text: "A black cat", emoji: "🐈‍⬛" },
    ],
  },
];

export const getSound = (id: string) => SOUNDS.find((s) => s.id === id);

export const MASTERY_STARS = 4; // every item must reach this to unlock the sound's sticker
