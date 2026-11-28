export type Experiment = {
  slug: string;
  title: string;
  kind: string;
  description: string;
  /** Card glow color. */
  accent: string;
  /** False skips link prefetching for pages that should only load when opened. */
  prefetch?: false;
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
  {
    slug: "bubbles",
    title: "Bubbles background",
    kind: "npm package",
    description: "A soft, drifting background I published on npm. Tune it live.",
    accent: "#3fa7ff",
    prefetch: false,
  },
];
