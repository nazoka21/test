import type { World } from "./types";

/**
 * Each world = one 5–8 minute lesson: 3–4 story steps + a free mini-scene.
 * Every scene follows the loop: story → model → shadow → speech action → reward.
 * Options reuse the scene's chunk so the child speaks in whole phrases from day one.
 */
export const WORLDS: World[] = [
  {
    id: "space",
    title: "Space Adventure",
    emoji: "🚀",
    character: { name: "Zip", emoji: "🤖" },
    theme: { from: "from-indigo-500", to: "to-violet-700", accent: "bg-indigo-500" },
    sticker: { id: "sticker-rocket", emoji: "🚀", name: "Rocket" },
    start: "rocket",
    scenes: {
      rocket: {
        id: "rocket",
        line: "Hello! I am Zip. Oh no, my rocket is broken!",
        visual: "🤖🚀💥",
        model: { phrase: "Let's fix the rocket!", focus: "r" },
        chunk: "Let's …!",
        options: [
          { say: "Let's fix the rocket!", emoji: "🔧", keywords: ["fix", "rocket"], reply: "Yes! Let's fix it! I need a tool.", next: "tools" },
          { say: "Let's fix it together!", emoji: "🤝", keywords: ["together"], reply: "Together! What a team! I need a tool.", next: "tools" },
        ],
        oops: { emoji: "🍕", line: "Pizza? Ha-ha! We can not fix a rocket with pizza! Say it again!" },
      },
      tools: {
        id: "tools",
        line: "Look! A red tool and a blue tool. Ask me for one!",
        visual: "🔴🔨  🔵🔧",
        model: { phrase: "Can I have the red one?", focus: "ae" },
        chunk: "Can I have …?",
        options: [
          { say: "Can I have the red one?", emoji: "🔴", keywords: ["red"], reply: "Here you are! The red hammer. Bang, bang!", next: "fly" },
          { say: "Can I have the blue one?", emoji: "🔵", keywords: ["blue"], reply: "Here you are! The blue wrench. Twist, twist!", next: "fly" },
        ],
        oops: { emoji: "🧦", line: "A sock? Hee-hee! A sock is not a tool! Try again!" },
      },
      fly: {
        id: "fly",
        line: "The rocket is fixed! Where do we fly?",
        visual: "🚀✨",
        model: { phrase: "Let's fly to the moon!", focus: "th-voiced" },
        chunk: "Let's …!",
        options: [
          { say: "Let's fly to the moon!", emoji: "🌙", keywords: ["moon"], reply: "To the moon! Three, two, one... whoosh!", next: "moon" },
          { say: "Let's fly to the stars!", emoji: "⭐", keywords: ["stars", "star"], reply: "To the stars! Three, two, one... whoosh!", next: "stars" },
        ],
        oops: { emoji: "🛁", line: "To the bathtub? Ha-ha! Rockets don't fly to bathtubs! Say it again!" },
      },
      moon: {
        id: "moon",
        line: "We are on the moon! Look, a little alien. Say hello!",
        visual: "🌙👽",
        model: { phrase: "Hello! What is your name?", focus: "w" },
        chunk: "What is …?",
        options: [
          { say: "Hello! What is your name?", emoji: "👋", keywords: ["name"], reply: "The alien says: My name is Blip! Nice to meet you!", next: "end" },
          { say: "Hello! How are you?", emoji: "😊", keywords: ["how", "are"], reply: "The alien says: I am fine, thank you!", next: "end" },
        ],
        oops: { emoji: "🦆", line: "Quack? The alien is not a duck! Ha-ha! Try again!" },
      },
      stars: {
        id: "stars",
        line: "Wow, so many stars! Let's count them.",
        visual: "⭐⭐⭐",
        model: { phrase: "One, two, three stars!", focus: "th-voiceless" },
        chunk: "One, two, three …!",
        options: [{ say: "One, two, three stars!", emoji: "3️⃣", keywords: ["three", "stars", "one", "two"], reply: "Perfect counting! You are a space star!", next: "end" }],
        oops: { emoji: "🐸", line: "Ribbit? A frog in space? Ha-ha! Count again!" },
      },
    },
    freeTalk: [
      { q: "What color is your rocket?", visual: "🚀🎨", hint: "My rocket is …" },
      { q: "What do you like?", visual: "💭", hint: "I like …" },
    ],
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
        line: "Hoo-hoo! I am Luna the owl. Welcome to the magic forest!",
        visual: "🦉🌲✨",
        model: { phrase: "Look at the big tree!", focus: "th-voiced" },
        chunk: "Look at the …!",
        options: [
          { say: "Look at the big tree!", emoji: "🌳", keywords: ["tree"], reply: "Yes! A big, old tree. It has a door!", next: "door" },
          { say: "Look at the little bird!", emoji: "🐦", keywords: ["bird"], reply: "Yes! A little bird. It looks sad.", next: "bird" },
        ],
        oops: { emoji: "🍦", line: "An ice cream? In the forest? Ha-ha! Look again!" },
      },
      door: {
        id: "door",
        line: "This is a magic door. It opens with magic words!",
        visual: "🌳🚪",
        model: { phrase: "Thank you, magic tree!", focus: "th-voiceless" },
        chunk: "Thank you, …!",
        options: [{ say: "Thank you, magic tree!", emoji: "🙏", keywords: ["thank", "tree"], reply: "Creak! The door is open! I see a box.", next: "box" }],
        oops: { emoji: "🥔", line: "Potato? Ha-ha! That is not a magic word! Try again!" },
      },
      bird: {
        id: "bird",
        line: "The little bird is sad. It wants water.",
        visual: "🐦💧",
        model: { phrase: "Here is some water!", focus: "w" },
        chunk: "Here is …!",
        options: [{ say: "Here is some water!", emoji: "💧", keywords: ["water"], reply: "Tweet, tweet! The bird is happy! It shows us a box.", next: "box" }],
        oops: { emoji: "🧃", line: "Juice? Hee-hee! Birds like water! Say it again!" },
      },
      box: {
        id: "box",
        line: "A treasure box! What do we do?",
        visual: "🧰✨",
        model: { phrase: "Let's open the box!", focus: "th-voiced" },
        chunk: "Let's …!",
        options: [
          { say: "Let's open the box!", emoji: "🔓", keywords: ["open", "box"], reply: "Wow! Three gold stars inside. For you!", next: "end" },
          { say: "Let's look inside!", emoji: "👀", keywords: ["look", "inside"], reply: "Wow! A rainbow inside. So pretty!", next: "end" },
        ],
        oops: { emoji: "🧦", line: "A sock? Hee-hee! Socks don't open boxes! Try again!" },
      },
    },
    freeTalk: [
      { q: "What animal do you like?", visual: "🦊🐰🐻", hint: "I like …" },
      { q: "Where is the owl?", visual: "🌳🦉", hint: "The owl is in the …" },
    ],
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
        line: "Welcome to my pet shop! Look at all the pets!",
        visual: "🏪🐶🐰",
        model: { phrase: "Can I have a rabbit?", focus: "ae" },
        chunk: "Can I have …?",
        options: [
          { say: "Can I have a puppy?", emoji: "🐶", keywords: ["puppy", "dog"], reply: "Here is a little puppy! Woof, woof!", next: "puppy" },
          { say: "Can I have a rabbit?", emoji: "🐰", keywords: ["rabbit", "bunny"], reply: "Here is a fluffy rabbit! Hop, hop!", next: "rabbit" },
        ],
        oops: { emoji: "🐊", line: "A crocodile? Ha-ha! No crocodiles in my shop! Try again!" },
      },
      puppy: {
        id: "puppy",
        line: "The puppy is hungry. Give it some food!",
        visual: "🐕🥣",
        model: { phrase: "Here is a crunchy bone!", focus: "r" },
        chunk: "Here is …!",
        options: [{ say: "Here is a crunchy bone!", emoji: "🦴", keywords: ["bone"], reply: "Crunch, crunch! The puppy loves it!", next: "name" }],
        oops: { emoji: "🎩", line: "A hat? Ha-ha! Puppies don't eat hats! Say it again!" },
      },
      rabbit: {
        id: "rabbit",
        line: "The rabbit is hungry. Give it some food!",
        visual: "🐇🥣",
        model: { phrase: "Here is a carrot!", focus: "r" },
        chunk: "Here is …!",
        options: [{ say: "Here is a carrot!", emoji: "🥕", keywords: ["carrot", "carrots"], reply: "Crunch, crunch! The rabbit loves carrots!", next: "name" }],
        oops: { emoji: "🧸", line: "A teddy bear? Hee-hee! Rabbits don't eat teddy bears! Try again!" },
      },
      name: {
        id: "name",
        line: "Your pet needs a name. Lucky or Sunny?",
        visual: "🍀 ☀️",
        model: { phrase: "Its name is Lucky!" },
        chunk: "Its name is …!",
        options: [
          { say: "Its name is Lucky!", emoji: "🍀", keywords: ["lucky"], reply: "Lucky! What a lovely name!", next: "end" },
          { say: "Its name is Sunny!", emoji: "☀️", keywords: ["sunny"], reply: "Sunny! What a lovely name!", next: "end" },
        ],
        oops: { emoji: "🍌", line: "Banana? Ha-ha! That is a funny name! Say it again!" },
      },
    },
    freeTalk: [
      { q: "What pet do you like?", visual: "🐶🐱🐹", hint: "I like …" },
      { q: "What color is your pet?", visual: "🎨🐾", hint: "My pet is …" },
    ],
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
