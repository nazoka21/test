/**
 * "Little" mode (ages 4–6, pre-readers): 1–3 word phrases per scene.
 * Same story graph as the 7–10 mode; only what the child hears and says is shorter.
 * options[i] corresponds to scene.options[i].
 */
export const LITTLE: Record<string, Record<string, { model: string; options: string[] }>> = {
  space: {
    rocket: { model: "Fix it!", options: ["Fix it!", "Together!"] },
    tools: { model: "Red, please!", options: ["Red, please!", "Blue, please!"] },
    fly: { model: "The moon!", options: ["The moon!", "The stars!"] },
    moon: { model: "Hello!", options: ["Hello!", "Hi, alien!"] },
    stars: { model: "One, two, three!", options: ["One, two, three!"] },
  },
  forest: {
    welcome: { model: "Big tree!", options: ["Big tree!", "Little bird!"] },
    door: { model: "Thank you!", options: ["Thank you!"] },
    bird: { model: "Water!", options: ["Water!"] },
    box: { model: "Open!", options: ["Open!", "Look!"] },
  },
  pets: {
    shop: { model: "A rabbit!", options: ["A puppy!", "A rabbit!"] },
    puppy: { model: "A bone!", options: ["A bone!"] },
    rabbit: { model: "A carrot!", options: ["A carrot!"] },
    name: { model: "Lucky!", options: ["Lucky!", "Sunny!"] },
  },
};
