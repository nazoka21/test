import type { World } from "./types";

export const WORLDS: World[] = [
  {
    id: "space",
    title: "Space Adventure",
    emoji: "🚀",
    character: { name: "Zip", emoji: "🤖" },
    theme: { from: "from-indigo-500", to: "to-violet-700", accent: "bg-indigo-500" },
    sticker: { id: "sticker-rocket", emoji: "🚀", name: "Rocket" },
    start: "hello",
    scenes: {
      hello: {
        id: "hello",
        line: "Hello! I am Zip, a space robot. Are you ready to fly?",
        visual: "🤖🚀",
        options: [
          { say: "Yes, I am ready!", emoji: "👍", keywords: ["yes", "ready"], reply: "Great! Three, two, one... go!", next: "planets" },
          { say: "Wait a minute!", emoji: "✋", keywords: ["wait", "minute"], reply: "Okay! Put on your helmet.", next: "helmet" },
        ],
      },
      helmet: {
        id: "helmet",
        line: "Your helmet is on. Are you ready now?",
        visual: "👩‍🚀",
        options: [{ say: "Yes, let's go!", emoji: "🚀", keywords: ["yes", "go"], reply: "Whoosh! We are in space!", next: "planets" }],
      },
      planets: {
        id: "planets",
        line: "Look! Two planets. Which one do we visit?",
        visual: "🔴 🪐 🔵",
        options: [
          { say: "The red planet!", emoji: "🔴", keywords: ["red"], reply: "The red planet. Hold on tight!", next: "red" },
          { say: "The blue planet!", emoji: "🔵", keywords: ["blue"], reply: "The blue planet. Here we go!", next: "blue" },
        ],
      },
      red: {
        id: "red",
        line: "It is hot here! I see a little alien. Say hello!",
        visual: "🌋👽",
        options: [
          { say: "Hello, little alien!", emoji: "👋", keywords: ["hello", "alien"], reply: "The alien is happy! It gives you a star!", next: "end" },
          { say: "How are you?", emoji: "😊", keywords: ["how", "are", "you"], reply: "The alien says: I am fine, thank you!", next: "end" },
        ],
      },
      blue: {
        id: "blue",
        line: "Brr, it is cold! I see three moons. Can you count them?",
        visual: "🌙🌙🌙",
        options: [{ say: "One, two, three!", emoji: "3️⃣", keywords: ["one", "two", "three"], reply: "Perfect counting! You are a space star!", next: "end" }],
      },
    },
  },
  {
    id: "forest",
    title: "Magic Forest",
    emoji: "🌳",
    character: { name: "Luna", emoji: "🦉" },
    theme: { from: "from-emerald-500", to: "to-teal-700", accent: "bg-emerald-500" },
    sticker: { id: "sticker-owl", emoji: "🦉", name: "Wise Owl" },
    start: "welcome",
    scenes: {
      welcome: {
        id: "welcome",
        line: "Hoo-hoo! Welcome to the Magic Forest. I am Luna the owl.",
        visual: "🦉🌲🌲",
        options: [
          { say: "Hello, Luna!", emoji: "👋", keywords: ["hello", "luna", "hi"], reply: "Hello, my friend! Follow me.", next: "path" },
          { say: "Nice to meet you!", emoji: "🤝", keywords: ["nice", "meet"], reply: "Nice to meet you too! Follow me.", next: "path" },
        ],
      },
      path: {
        id: "path",
        line: "There are two paths. Left or right?",
        visual: "⬅️ 🌲 ➡️",
        options: [
          { say: "Let's go left!", emoji: "⬅️", keywords: ["left"], reply: "Left it is! I hear water.", next: "river" },
          { say: "Let's go right!", emoji: "➡️", keywords: ["right"], reply: "Right it is! I see a big tree.", next: "tree" },
        ],
      },
      river: {
        id: "river",
        line: "A big river! The frog can help us. Ask him nicely.",
        visual: "🌊🐸",
        options: [{ say: "Please help us, Mister Frog!", emoji: "🐸", keywords: ["please", "help", "frog"], reply: "Ribbit! Jump on the leaves!", next: "treasure" }],
      },
      tree: {
        id: "tree",
        line: "A magic tree! It opens a door if you say: thank you, tree!",
        visual: "🌳✨",
        options: [{ say: "Thank you, tree!", emoji: "🙏", keywords: ["thank", "tree"], reply: "The door is open! Let's go in.", next: "treasure" }],
      },
      treasure: {
        id: "treasure",
        line: "We found a treasure box! What is inside?",
        visual: "🧰✨",
        options: [
          { say: "Three gold stars!", emoji: "⭐", keywords: ["three", "gold", "stars", "star"], reply: "Wow! Three gold stars for you!", next: "end" },
          { say: "A big rainbow!", emoji: "🌈", keywords: ["rainbow"], reply: "A rainbow! The forest is so happy!", next: "end" },
        ],
      },
    },
  },
  {
    id: "pets",
    title: "Pet Shop",
    emoji: "🐾",
    character: { name: "Whiskers", emoji: "🐱" },
    theme: { from: "from-amber-400", to: "to-orange-600", accent: "bg-amber-500" },
    sticker: { id: "sticker-puppy", emoji: "🐶", name: "Happy Puppy" },
    start: "shop",
    scenes: {
      shop: {
        id: "shop",
        line: "Welcome to my pet shop! What pet do you want?",
        visual: "🏪🐶🐰",
        options: [
          { say: "I want a puppy!", emoji: "🐶", keywords: ["puppy", "dog"], reply: "Here is a little puppy! Woof!", next: "puppy" },
          { say: "I want a rabbit!", emoji: "🐰", keywords: ["rabbit", "bunny"], reply: "Here is a fluffy rabbit!", next: "rabbit" },
        ],
      },
      puppy: {
        id: "puppy",
        line: "This puppy is very happy! What color is it?",
        visual: "🐕",
        options: [
          { say: "It is brown and white.", emoji: "🤎🤍", keywords: ["brown", "white"], reply: "Yes! Brown and white. So cute!", next: "name" },
          { say: "It is black.", emoji: "🖤", keywords: ["black"], reply: "Yes! A black puppy. So cute!", next: "name" },
        ],
      },
      rabbit: {
        id: "rabbit",
        line: "The rabbit is hungry. What does it eat?",
        visual: "🐇❓",
        options: [{ say: "It eats carrots!", emoji: "🥕", keywords: ["carrot", "carrots"], reply: "Crunch, crunch! The rabbit loves carrots!", next: "name" }],
      },
      name: {
        id: "name",
        line: "Your pet needs a name. Lucky or Sunny?",
        visual: "🍀 ☀️",
        options: [
          { say: "Its name is Lucky!", emoji: "🍀", keywords: ["lucky"], reply: "Lucky! What a lovely name. Thank you for visiting!", next: "end" },
          { say: "Its name is Sunny!", emoji: "☀️", keywords: ["sunny"], reply: "Sunny! What a lovely name. Thank you for visiting!", next: "end" },
        ],
      },
    },
  },
];

export function getWorld(id: string): World | undefined {
  return WORLDS.find((w) => w.id === id);
}

/** Longest possible path — used to compute max stars for a world. */
export function maxScenes(world: World): number {
  const memo = new Map<string, number>();
  const depth = (id: string): number => {
    if (id === "end") return 0;
    if (memo.has(id)) return memo.get(id)!;
    memo.set(id, 0);
    const d = 1 + Math.max(...world.scenes[id].options.map((o) => depth(o.next)));
    memo.set(id, d);
    return d;
  };
  return depth(world.start);
}
