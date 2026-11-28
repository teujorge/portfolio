/** Bubble settings shared by the lab page and the isolated frame that runs the package. */

export type Rgba = { r: number; g: number; b: number; a: number };

export type BubbleSettings = {
  quantity: number;
  /** px */
  blur: number;
  /** px per second */
  minSpeed: number;
  maxSpeed: number;
  /** percent of the window width */
  minSize: number;
  maxSize: number;
  /** Empty means the package picks random colors. */
  colors: Rgba[];
};

/** Kept modest: every bubble is a full-window canvas redraw under a CSS blur. */
export const DEFAULTS: Omit<BubbleSettings, "colors"> = {
  quantity: 8,
  blur: 40,
  minSpeed: 10,
  maxSpeed: 40,
  minSize: 15,
  maxSize: 35,
};

/** Slider caps that stay smooth on an average laptop. */
export const LIMITS = {
  quantity: { min: 1, max: 30, step: 1 },
  blur: { min: 0, max: 80, step: 5 },
  speed: { min: 0, max: 150, step: 5 },
  size: { min: 5, max: 60, step: 1 },
} as const;

/** Bubbles are drawn see-through, so they mix where they overlap. */
export const ALPHA = 0.45;

export function hexToRgba(hex: string, a = ALPHA): Rgba | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a };
}

export function rgbaToHex({ r, g, b }: Rgba): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function toQuery(s: BubbleSettings): string {
  const q = new URLSearchParams({
    n: String(s.quantity),
    b: String(s.blur),
    s: `${s.minSpeed}-${s.maxSpeed}`,
    z: `${s.minSize}-${s.maxSize}`,
  });
  if (s.colors.length) q.set("c", s.colors.map((c) => rgbaToHex(c).slice(1)).join("-"));
  return q.toString();
}

function pair(raw: string | null, lo: number, hi: number, fallback: [number, number]): [number, number] {
  const [a, b] = (raw ?? "").split("-").map(Number);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return fallback;
  const x = clamp(a, lo, hi);
  const y = clamp(b, lo, hi);
  return x <= y ? [x, y] : [y, x];
}

/** Reads settings back from a query string, clamped to the same limits as the sliders. */
export function fromQuery(search: string): BubbleSettings {
  const q = new URLSearchParams(search);
  const num = (key: string, lo: number, hi: number, fallback: number) => {
    const v = Number(q.get(key));
    return q.has(key) && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;
  };
  const [minSpeed, maxSpeed] = pair(q.get("s"), LIMITS.speed.min, LIMITS.speed.max, [DEFAULTS.minSpeed, DEFAULTS.maxSpeed]);
  const [minSize, maxSize] = pair(q.get("z"), LIMITS.size.min, LIMITS.size.max, [DEFAULTS.minSize, DEFAULTS.maxSize]);
  const colors = (q.get("c") ?? "")
    .split("-")
    .slice(0, 8)
    .map((h) => hexToRgba(h))
    .filter((c): c is Rgba => c !== null);
  return {
    quantity: num("n", LIMITS.quantity.min, LIMITS.quantity.max, DEFAULTS.quantity),
    blur: num("b", LIMITS.blur.min, LIMITS.blur.max, DEFAULTS.blur),
    minSpeed,
    maxSpeed,
    minSize,
    maxSize,
    colors,
  };
}
