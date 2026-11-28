import { profile } from "@/content/profile";

export type Experiment = {
  slug: string;
  title: string;
  kind: string;
  description: string;
  /** Card glow color. */
  accent: string;
};

export const experiments: Experiment[] = [
  {
    slug: "boids",
    title: "Boids",
    kind: "Simulation",
    description: "A flock that follows three simple rules. Tweak them and watch it change.",
    accent: "var(--v)",
  },
  {
    slug: "snake",
    title: "Snake",
    kind: "Game",
    description: "The classic. Eat, grow, and stay off the walls and your own tail.",
    accent: "var(--c)",
  },
  {
    slug: "monty-hall",
    title: "Monty Hall",
    kind: "Probability",
    description: "Three doors, one car. Run a few thousand games and see why switching wins.",
    accent: "#21c6c0",
  },
  {
    slug: "sierpinski",
    title: "Sierpiński triangle",
    kind: "Fractal",
    description: "Pick a random corner, jump halfway there, repeat. A fractal shows up.",
    accent: "#e84b9c",
  },
];

/** Page title used by every lab page. */
export function labTitle(page?: string): string {
  return page ? `${page} · Lab · ${profile.name}` : `Lab · ${profile.name}`;
}
