"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { placesSummaryParts, stopLabelParts, type RouteStop } from "@/content/profile";
import { createCanvasLoop, cssVar, onThemeChange, useReducedMotion, type Surface } from "@/lib/canvas";
import { label as labelMotion } from "@/lib/motion";

const LAND_URL = "/data/land-dots.json";
const D = Math.PI / 180;
const ARC_STEPS = 56;

/* Tour timing, in ms. Legs take longer the farther they fly. */
const LEG_MIN = 1100;
const LEG_MAX = 2600;
/** Great-circle angle (radians) that gets the longest flight. */
const LEG_FAR = 2.1;
/** Rest on each stop. Long enough to read the label after the camera settles. */
const DWELL = 1700;
/** Rest after the last landing before the globe is handed to the visitor. */
const SETTLE = 700;
/** The camera starts drifting toward the next stop this early. */
const LEAD = 150;
/** Tail length as a share of the leg. */
const TAIL = 0.35;
const REST_ALPHA = 0.32;
const LIVE_ALPHA = 0.95;
/** A finished leg eases from bright to resting over this long. */
const LEG_COOL = 400;
/** The city label appears this long after landing. */
const LABEL_DELAY = 150;
/** Camera speed (rad/s) under which it counts as settled for showing a label. */
const CALM_SPEED = 0.06;
/** Longest the label waits for the camera after landing. */
const LABEL_MAX_WAIT = 600;
/* Label and caption timing come from the shared Animate UI tokens, so the globe moves like the rest of the site. */
const LABEL_IN = labelMotion.in.duration * 1000;
const LABEL_OUT = labelMotion.out.duration * 1000;
const LABEL_SHIFT = labelMotion.shift;
/** The caption under the globe crossfades between stops. Slow enough to read as calm, not as a blink. */
const CAPTION_FADE = 480;
const CAPTION_EASE = "cubic-bezier(0.45, 0, 0.55, 1)";
/** A touch of blur on the text going out and coming in, so the two never look doubled. */
const CAPTION_BLUR = "2px";
/**
 * The old text is gone by this share of the fade and the new text starts at this share. They overlap
 * in the middle, so the line is never blank, but neither sits at full strength over the other.
 */
const CAPTION_OUT_BY = 0.62;
const CAPTION_IN_FROM = 0.28;
/** One stacked layer of caption text. All layers of a piece share the same grid cell. */
const CAPTION_LAYER = "col-start-1 row-start-1 whitespace-pre";
/** One piece of the caption (a year, a city, a number...). Only pieces whose text changes animate. */
/* The single column is as wide as the piece itself, so while the width eases both layers stay centered on it. */
const CAPTION_PIECE = "inline-grid grid-cols-[minmax(0,1fr)] justify-items-center";

/** Camera spring stiffness (rad/s). Critically damped, so it settles without overshoot. */
const CAMERA_W = 7;
/** How fast a flick decays, per second. */
const SPIN_DECAY = 3.2;

/* Pointer */
const HIT_MOUSE = 14;
const HIT_TOUCH = 24;
/** Space between a pin and its label, and between a label and the viewport edge. */
const GAP = 14;
const EDGE = 10;

const LABEL =
  "pointer-events-none invisible absolute top-0 left-0 z-10 w-max max-w-[min(260px,calc(100vw-24px))] rounded-md border border-line bg-[color-mix(in_srgb,var(--card)_86%,transparent)] px-2 py-1 font-mono text-[12px] leading-[1.45] text-mut shadow-sm backdrop-blur-sm will-change-transform";

type Vec = [number, number, number];

function vec(lat: number, lon: number): Vec {
  const la = lat * D;
  const lo = lon * D;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
}

function slerp(a: Vec, b: Vec, k: number): { v: Vec; w: number } {
  const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(d);
  if (w < 1e-4) return { v: a, w: 0 };
  const s = Math.sin(w);
  const p = Math.sin((1 - k) * w) / s;
  const q = Math.sin(k * w) / s;
  return { v: [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q], w };
}

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Small spring for pins popping in: overshoots a touch, then settles at 1. */
const popIn = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-9 * t) * Math.cos(11 * t));
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Moves `from` toward `to` at a fixed rate per ms, so fades are frame-rate independent. */
const approach = (from: number, to: number, dt: number, msIn: number, msOut: number) =>
  to > from ? Math.min(to, from + dt / msIn) : Math.max(to, from - dt / msOut);

type EarthProps = {
  /** Stays in order. A place visited twice gets one pin. */
  stops: RouteStop[];
  /** Short line shown under the place count. */
  note?: string;
  /** Accessible description of the globe. */
  label?: string;
  className?: string;
};

/** One HTML label laid over the canvas: where it is, how visible, and which pin it belongs to. */
type Label = {
  el: HTMLElement;
  pin: number;
  w: number;
  h: number;
  x: number;
  y: number;
  /** 0 to 1, eased in and out. */
  shown: number;
  /** Where the label was when it switched pins, for a short glide to the new one. */
  from: [number, number] | null;
  movedAt: number;
  /** Side the label sits on (index into the side list), kept while it is showing so it never flips. */
  side: number;
  /** Current enter offset in px. */
  lift: number;
};

/**
 * A dotted globe that flies through the cities once, then keeps the whole route drawn.
 * Drag (and flick) to spin it. Hover or tap a pin, or focus the globe and use the arrow keys,
 * to see every stay there. With reduced motion it starts on the finished route and nothing animates.
 *
 * Labels are HTML laid over the canvas, so the canvas edges never clip them.
 */
export function Earth({ stops, note, label = "Globe showing a route between cities", className = "" }: EarthProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  preload(LAND_URL, { as: "fetch", crossOrigin: "anonymous" });

  useEffect(() => {
    const canvas = canvasRef.current;
    const tagEl = tagRef.current;
    const tipEl = tipRef.current;
    if (!canvas || !tagEl || !tipEl || stops.length === 0) return;

    const C = stops.map((c) => ({ ...c, v: vec(c.lat, c.lon) }));
    const last = C.length - 1;

    // One pin per place, listing every stay there.
    const P: { id: string; v: Vec; name: string; lines: string[] }[] = [];
    const pinOf: number[] = [];
    for (const c of C) {
      let i = P.findIndex((p) => p.id === c.place);
      if (i < 0) {
        i = P.length;
        P.push({ id: c.place, v: c.v, name: c.name, lines: [] });
      }
      P[i].lines.push(c.note ? `${c.year} ${c.note}` : `${c.year}`);
      pinOf.push(i);
    }

    // Legs that repeat a pair of places, or return somewhere already visited, fly a little higher
    // so their lines never sit on top of each other.
    const bump = C.map((_, j) => {
      if (j === 0) return 0;
      const a = pinOf[j - 1];
      const b = pinOf[j];
      let n = 0;
      for (let i = 1; i < j; i++) {
        const pa = pinOf[i - 1];
        const pb = pinOf[i];
        if ((pa === a && pb === b) || (pa === b && pb === a)) n++;
      }
      const revisit = pinOf.slice(0, j).includes(b) ? 1 : 0;
      return 0.07 * n + 0.04 * revisit;
    });

    // Tour schedule on its own clock. Leg j flies from stop j-1 to stop j, starting at start[j].
    const dur = C.map((c, j) => (j === 0 ? 0 : LEG_MIN + (LEG_MAX - LEG_MIN) * clamp01(slerp(C[j - 1].v, c.v, 0).w / LEG_FAR)));
    const start: number[] = [0];
    for (let j = 1; j <= last; j++) start[j] = (j === 1 ? DWELL : start[j - 1] + dur[j - 1] + DWELL);
    const landed = C.map((_, j) => start[j] + dur[j]);
    const tourEnd = landed[last] + SETTLE;

    /** Which stop the tour is heading to at clock time t, and how far along the leg (0 to 1). */
    const at = (t: number) => {
      let j = 0;
      while (j < last && t >= start[j + 1]) j++;
      return { idx: j, p: j === 0 ? 1 : clamp01((t - start[j]) / dur[j]) };
    };
    const routePoint = (t: number): Vec => {
      const { idx, p } = at(t);
      return idx === 0 ? C[0].v : slerp(C[idx - 1].v, C[idx].v, easeInOut(p)).v;
    };

    let land = new Float32Array(0);

    // Camera, as longitude and latitude with velocities for the spring and for flicks.
    let lon0 = Math.atan2(C[0].v[0], C[0].v[2]);
    let lat0 = Math.asin(C[0].v[1]) * 0.7;
    let vLon = 0;
    let vLat = 0;
    let spinning = false;

    let clock = 0;
    let prevNow = 0;
    let done = false;
    let hold = 0;
    let drag: { x: number; y: number; t: number } | null = null;
    let downAt: { x: number; y: number } | null = null;
    let cx = 0;
    let cy = 0;
    let R = 1;

    /** Pin under the pointer or picked with the keyboard, or -1. */
    let hover = -1;
    /** Last hovered pin, kept while its highlight fades out. */
    let focusPin = -1;
    let focusAmt = 0;
    /** Pin the camera turns to after a keyboard pick, or -1. */
    let aim = -1;

    const colors = { dot: "", coral: "" };
    const readColors = () => {
      colors.dot = cssVar("--dot");
      colors.coral = cssVar("--c-rgb");
    };
    readColors();

    // ---- Caption under the globe, crossfaded between stops ----
    // Each line is split into pieces (year, city, numbers, words). Only a piece whose text changes
    // animates: its new text fades in on top of the old one in the same spot while the old one fades
    // out, and the piece's width eases from old to new so the text around it glides instead of jumping.
    // Both lines keep one height the whole time, so nothing below moves.
    /** -1 until the first frame, which sets the caption and count without motion. */
    let captionIdx = -1;
    const swapPiece = (box: HTMLElement, text: string, animate: boolean) => {
      const layers = Array.from(box.children) as HTMLElement[];
      const current = layers[layers.length - 1];
      if (current?.textContent === text) return;
      // An earlier swap still running (only if stops change faster than the fade) ends now.
      for (const an of box.getAnimations({ subtree: true })) an.cancel();
      for (const old of layers.slice(0, -1)) old.remove();
      const fromW = box.getBoundingClientRect().width;
      const next = document.createElement("span");
      next.className = CAPTION_LAYER;
      next.textContent = text;
      box.append(next);
      if (!current || !animate) {
        current?.remove();
        return;
      }
      const toW = next.getBoundingClientRect().width;
      current.setAttribute("aria-hidden", "true");
      const timing = { duration: CAPTION_FADE, easing: CAPTION_EASE };
      const fadeIn = next.animate(
        [
          { opacity: 0, filter: `blur(${CAPTION_BLUR})` },
          { opacity: 0, filter: `blur(${CAPTION_BLUR})`, offset: CAPTION_IN_FROM },
          { opacity: 1, filter: "blur(0)" },
        ],
        timing,
      );
      current.animate(
        [
          { opacity: 1, filter: "blur(0)" },
          { opacity: 0, filter: `blur(${CAPTION_BLUR})`, offset: CAPTION_OUT_BY },
          { opacity: 0, filter: `blur(${CAPTION_BLUR})` },
        ],
        { ...timing, fill: "forwards" },
      );
      const grow = Math.abs(toW - fromW) > 0.5 ? box.animate([{ width: `${fromW}px` }, { width: `${toW}px` }], timing) : null;
      fadeIn.finished.then(
        () => {
          current.remove();
          grow?.cancel();
        },
        () => {},
      );
    };
    const setLine = (line: HTMLElement | null, parts: string[], animate: boolean) => {
      if (!line) return;
      parts.forEach((text, k) => {
        let box = line.children[k] as HTMLElement | undefined;
        if (!box) {
          box = document.createElement("span");
          box.className = CAPTION_PIECE;
          line.append(box);
        }
        swapPiece(box, text, animate);
      });
    };
    const setCaption = (i: number) => {
      if (i === captionIdx) return;
      const animate = captionIdx >= 0 && !reduce;
      captionIdx = i;
      setLine(captionRef.current, stopLabelParts(C[i]), animate);
      // The place count ticks up with the caption.
      setLine(countRef.current, placesSummaryParts(stops.slice(0, i + 1)), animate);
    };

    // ---- HTML labels ----
    const makeLabel = (el: HTMLElement): Label => ({ el, pin: -1, w: 0, h: 0, x: 0, y: 0, shown: 0, from: null, movedAt: 0, side: -1, lift: 0 });
    const tag = makeLabel(tagEl);
    const tip = makeLabel(tipEl);

    /** City on the first line, then one stay per line. */
    const fill = (l: Label, lines: string[]) => {
      l.el.replaceChildren(
        ...lines.map((text, i) => {
          const line = document.createElement("span");
          line.className = i === 0 ? "block font-medium text-fg" : "block";
          line.textContent = text;
          return line;
        }),
      );
      l.w = l.el.offsetWidth;
      l.h = l.el.offsetHeight;
    };

    /**
     * Points a label at a pin and returns whether it should show this frame.
     * With `glide` (mouse hover) a visible label slides over to the new pin. Otherwise the old
     * label fades out where it is first, and the new text only appears once it is gone,
     * so a label never shows one city's name next to another city's pin.
     */
    const sync = (l: Label, pin: number, want: boolean, glide: boolean, lines: () => string[]) => {
      if (pin < 0) return false;
      if (pin !== l.pin) {
        if (l.pin >= 0 && l.shown > 0.02 && !glide && !reduce) return false;
        l.from = glide && l.shown > 0.05 && !reduce ? [l.x, l.y] : null;
        l.movedAt = performance.now();
        l.pin = pin;
        fill(l, lines());
      }
      return want;
    };

    /**
     * Places a label beside its pin. Tries right, above, below, then left (left last keeps it off the
     * text column), takes the first side that fits the viewport and clamps it inside. Fades with
     * `want` and with the pin's distance from the horizon.
     */
    const place = (l: Label, pt: Vec | null, want: boolean, dt: number) => {
      l.shown = reduce ? (want ? 1 : 0) : approach(l.shown, want ? 1 : 0, dt, LABEL_IN, LABEL_OUT);
      const horizon = pt ? clamp01((pt[2] - 0.02) / 0.16) : 0;
      const alpha = l.shown * horizon;
      if (!pt || alpha <= 0.01) {
        l.el.style.visibility = "hidden";
        return;
      }
      const r = canvas.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const ax = r.left + pt[0];
      const ay = r.top + pt[1];
      const { w, h } = l;
      const sides: [number, number][] = [
        [ax + GAP, ay - h / 2],
        [ax - w / 2, ay - GAP - h],
        [ax - w / 2, ay + GAP],
        [ax - GAP - w, ay - h / 2],
      ];
      const fits = ([x, y]: [number, number]) => x >= EDGE && x + w <= vw - EDGE && y >= EDGE && y + h <= vh - EDGE;
      // Keep the side while the label is up; pick again only once it has faded or no longer fits.
      if (l.side < 0 || l.shown < 0.05 || !fits(sides[l.side])) {
        const s = sides.findIndex(fits);
        l.side = s < 0 ? 0 : s;
      }
      let [x, y] = sides[l.side];
      x = Math.min(Math.max(x, EDGE), vw - EDGE - w) - r.left;
      y = Math.min(Math.max(y, EDGE), vh - EDGE - h) - r.top;
      if (l.from) {
        const k = easeOut(clamp01((performance.now() - l.movedAt) / LABEL_IN));
        x = l.from[0] + (x - l.from[0]) * k;
        y = l.from[1] + (y - l.from[1]) * k;
        if (k >= 1) l.from = null;
      }
      l.x = x;
      l.y = y;
      // Slides up a few pixels while fading in; fades out in place so it never drifts back down.
      if (want) l.lift = (1 - easeOut(l.shown)) * LABEL_SHIFT;
      const lift = l.lift;
      // Sub-pixel, so slow drifts glide instead of stepping a pixel at a time.
      l.el.style.transform = `translate3d(${x.toFixed(2)}px,${(y + lift).toFixed(2)}px,0)`;
      l.el.style.opacity = (easeOut(l.shown) * horizon).toFixed(3);
      l.el.style.visibility = "visible";
    };

    const proj = (v: Vec, k = 1): Vec => {
      const cl = Math.cos(lon0);
      const sl = Math.sin(lon0);
      const x = v[0] * cl - v[2] * sl;
      const z = v[0] * sl + v[2] * cl;
      const cp = Math.cos(lat0);
      const sp = Math.sin(lat0);
      const y = v[1] * cp - z * sp;
      const z2 = v[1] * sp + z * cp;
      return [cx + x * R * k, cy - y * R * k, z2];
    };

    /** Point on leg j at fraction k, lifted off the surface, or null when the globe hides it. */
    const legPoint = (j: number, k: number): Vec | null => {
      const m = slerp(C[j - 1].v, C[j].v, k);
      const lift = 1 + (0.06 + bump[j] + (0.22 * m.w) / Math.PI) * Math.sin(Math.PI * k);
      const p = proj(m.v, lift);
      // Lifted points stay visible past the limb; hide only what is behind the globe's disc.
      return p[2] < 0 && (p[0] - cx) ** 2 + (p[1] - cy) ** 2 < R * R ? null : p;
    };

    /** Strokes leg j from fraction a to b. With `fade`, alpha ramps up toward b (the head). */
    const strokeLeg = (ctx: CanvasRenderingContext2D, j: number, a: number, b: number, alpha: number, fade = false) => {
      if (b <= a) return;
      const n = Math.max(2, Math.ceil((b - a) * ARC_STEPS));
      let prev: Vec | null = legPoint(j, a);
      if (!fade) ctx.beginPath();
      for (let s = 1; s <= n; s++) {
        const k = a + ((b - a) * s) / n;
        const pt = legPoint(j, k);
        if (prev && pt) {
          if (fade) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${colors.coral},${(alpha * (s / n) ** 1.6).toFixed(3)})`;
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(pt[0], pt[1]);
            ctx.stroke();
          } else {
            if (s === 1 || !prev) ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(pt[0], pt[1]);
          }
        } else if (!fade && pt) {
          ctx.moveTo(pt[0], pt[1]);
        }
        prev = pt;
      }
      if (!fade) {
        ctx.strokeStyle = `rgba(${colors.coral},${alpha.toFixed(3)})`;
        ctx.stroke();
      }
    };

    const draw = ({ ctx, w, h }: Surface, dt: number) => {
      const { dot, coral } = colors;
      const t = done ? Math.max(clock, tourEnd) : clock;
      const { idx, p } = done ? { idx: last, p: 1 } : at(t);
      const now = performance.now();
      ctx.clearRect(0, 0, w, h);

      // Highlight for the hovered place: its legs brighten, everything else dims a little.
      if (hover >= 0) focusPin = hover;
      focusAmt = reduce ? (hover >= 0 ? 1 : 0) : approach(focusAmt, hover >= 0 ? 1 : 0, dt, 150, 220);
      if (focusAmt <= 0) focusPin = -1;
      const dim = 1 - 0.45 * focusAmt;

      const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      g.addColorStop(0, `rgba(${dot},.10)`);
      g.addColorStop(1, `rgba(${dot},.02)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${dot},.22)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      for (let i = 0; i < land.length; i += 3) {
        const q = proj([land[i], land[i + 1], land[i + 2]]);
        if (q[2] < 0) continue;
        ctx.fillStyle = `rgba(${dot},${0.18 + q[2] * 0.62})`;
        ctx.fillRect(q[0] - 0.9, q[1] - 0.9, 1.9, 1.9);
      }

      // Legs: finished ones rest (after cooling down from bright), the live one has a head and tail.
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (let j = 1; j <= idx; j++) {
        const linked = focusPin >= 0 && (pinOf[j - 1] === focusPin || pinOf[j] === focusPin);
        const rest = linked ? REST_ALPHA + (0.85 - REST_ALPHA) * focusAmt : REST_ALPHA * dim;
        if (j < idx || p >= 1) {
          const cool = reduce ? 1 : easeOut(clamp01((t - landed[j]) / LEG_COOL));
          strokeLeg(ctx, j, 0, 1, Math.max(rest, LIVE_ALPHA + (REST_ALPHA - LIVE_ALPHA) * cool));
        } else {
          const e = easeInOut(p);
          strokeLeg(ctx, j, 0, e, rest);
          strokeLeg(ctx, j, Math.max(0, e - TAIL), e, LIVE_ALPHA, true);
          const head = legPoint(j, e);
          if (head) {
            ctx.fillStyle = `rgba(${coral},1)`;
            ctx.beginPath();
            ctx.arc(head[0], head[1], 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Pins: pop in with a small spring and one soft ripple when the head lands.
      const arrivedAt = P.map(() => -Infinity);
      const firstAt = P.map(() => Infinity);
      for (let n = 0; n <= last; n++) {
        const reached = n === 0 || n < idx || (n === idx && p >= 1);
        if (reached || done) {
          arrivedAt[pinOf[n]] = Math.max(arrivedAt[pinOf[n]], landed[n]);
          firstAt[pinOf[n]] = Math.min(firstAt[pinOf[n]], landed[n]);
        }
      }
      for (let n = 0; n < P.length; n++) {
        const pt = proj(P[n].v);
        if (pt[2] < 0) continue;
        const seen = firstAt[n] !== Infinity;
        const isFocus = n === focusPin;
        let r = 2.2;
        let a = 0.5 * dim;
        if (seen) {
          const pop = reduce || done ? 1 : popIn((t - firstAt[n]) / 1000);
          r = 2.2 + 1.2 * pop + (isFocus ? 1.8 * focusAmt : 0);
          a = isFocus ? 1 : 1 - 0.35 * focusAmt;
          const since = t - arrivedAt[n];
          if (!reduce && !done && since >= 0 && since < 900) {
            const k = since / 900;
            ctx.strokeStyle = `rgba(${coral},${(0.5 * (1 - k)).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], 4 + 20 * easeOut(k), 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        if (isFocus && focusAmt > 0) {
          ctx.fillStyle = `rgba(${coral},${(0.16 * focusAmt).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 12 * (0.7 + 0.3 * focusAmt), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = seen ? `rgba(${coral},${a.toFixed(3)})` : `rgba(${dot},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ring on the current stop: pulses while touring, slows to a gentle breath at the end.
      const cur = proj(C[idx].v);
      const arrived = p >= 1;
      if (arrived && cur[2] > 0) {
        const ring = reduce ? 9 : done ? 9 + 2.5 * Math.sin(now / 900) : 8 + 5 * Math.abs(Math.sin(now / 500));
        ctx.strokeStyle = `rgba(${coral},.55)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cur[0], cur[1], ring, 0, Math.PI * 2);
        ctx.stroke();
      }

      // What the text says comes from one place: the last stop the arc head has reached.
      // While a leg flies, the previous stop's label fades out and its caption stays.
      // A short beat after the head lands, label, caption and count switch together.
      // Wait for the camera to (nearly) stop so the label does not slide in while the pin is still
      // drifting under it. Capped, so it never feels late.
      const since = t - landed[idx];
      const calm = Math.abs(vLon) + Math.abs(vLat) < CALM_SPEED;
      const landedHere = arrived && (reduce || done || (since >= LABEL_DELAY && (calm || since >= LABEL_MAX_WAIT)));
      const textIdx = landedHere ? idx : Math.max(0, idx - 1);
      const textPin = pinOf[textIdx];

      // Keyboard picks wait until the camera has turned to the pin; mouse hover shows at once.
      const tipPin = hover;
      const settled = tipPin >= 0 && (aim !== tipPin || proj(P[tipPin].v)[2] > 0.95);
      const tipWant = sync(tip, tipPin, settled, aim < 0, () => [P[tipPin].name, ...P[tipPin].lines]);
      const tagWant = sync(tag, textPin, landedHere && hover < 0 && tip.shown < 0.5, false, () => [P[textPin].name]);
      place(tag, tag.pin >= 0 ? proj(P[tag.pin].v) : null, tagWant, dt);
      place(tip, tip.pin >= 0 ? proj(P[tip.pin].v) : null, tipWant, dt);

      setCaption(textIdx);
    };

    /** Critically damped spring toward a point on the globe, independent of frame rate. */
    const springTo = (v: Vec, dtMs: number) => {
      const tLon = lon0 + wrapAngle(Math.atan2(v[0], v[2]) - lon0);
      const tLat = Math.asin(v[1]) * 0.7;
      let left = Math.min(dtMs, 100) / 1000;
      while (left > 0) {
        const h = Math.min(left, 1 / 120);
        vLon += (CAMERA_W * CAMERA_W * (tLon - lon0) - 2 * CAMERA_W * vLon) * h;
        vLat += (CAMERA_W * CAMERA_W * (tLat - lat0) - 2 * CAMERA_W * vLat) * h;
        lon0 += vLon * h;
        lat0 += vLat * h;
        left -= h;
      }
    };

    /** A flick keeps spinning and slows down smoothly. */
    const coast = (dtMs: number) => {
      const s = Math.min(dtMs, 100) / 1000;
      lon0 += vLon * s;
      lat0 = Math.max(-1.2, Math.min(1.2, lat0 + vLat * s));
      const k = Math.exp(-SPIN_DECAY * s);
      vLon *= k;
      vLat *= k;
      if (Math.abs(vLon) + Math.abs(vLat) < 0.02) {
        spinning = false;
        vLon = 0;
        vLat = 0;
      }
    };

    const frame = (s: Surface, now: number) => {
      // After a pause (off screen, hidden tab) carry on where we left off.
      const dt = prevNow ? Math.min(now - prevNow, 100) : 16.7;
      prevNow = now;
      clock += dt;
      if (!done && clock >= tourEnd) {
        // Tour finished: everything stays drawn and the globe is the visitor's.
        done = true;
      }

      if (drag) {
        // Position follows the pointer directly; velocity is tracked in the move handler.
      } else if (spinning) {
        coast(dt);
      } else if (aim >= 0) {
        springTo(P[aim].v, dt);
      } else if (!done && now > hold) {
        springTo(routePoint(clock + LEAD), dt);
      } else {
        vLon = 0;
        vLat = 0;
      }
      draw(s, dt);
    };

    const paintStill = (s: Surface) => {
      if (!done) {
        done = true;
        clock = tourEnd;
        lon0 = -72 * D;
        lat0 = 12 * D;
      }
      draw(s, 1000);
    };

    const loop = createCanvasLoop(canvas, {
      animate: !reduce,
      resize: ({ w, h }) => {
        R = w * 0.4;
        cx = w / 2;
        cy = h / 2;
      },
      paint: (s) => (reduce ? paintStill(s) : draw(s, 0)),
      frame,
    });

    /** Nearest visible pin within reach of the pointer, or -1. */
    const pinAt = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const reach = e.pointerType === "mouse" ? HIT_MOUSE : HIT_TOUCH;
      let best = -1;
      let bestD = reach * reach;
      for (let n = 0; n < P.length; n++) {
        const pt = proj(P[n].v);
        if (pt[2] < 0.05) continue;
        const d = (pt[0] - x) ** 2 + (pt[1] - y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = n;
        }
      }
      return best;
    };
    const setHover = (n: number) => {
      if (n === hover) return;
      hover = n;
      loop.invalidate();
    };

    // Keyboard: arrows step through the places in route order, Home and End jump, Escape clears.
    const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const onKey = (e: KeyboardEvent) => {
      let n: number;
      if (e.key in STEP) {
        const k = STEP[e.key];
        n = hover < 0 ? (k > 0 ? 0 : P.length - 1) : (hover + k + P.length) % P.length;
      } else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = P.length - 1;
      else if (e.key === "Escape") n = -1;
      else return;
      e.preventDefault();
      aim = n;
      spinning = false;
      if (n >= 0 && reduce) {
        // No animation loop to turn the camera, so jump straight there.
        lon0 = Math.atan2(P[n].v[0], P[n].v[2]);
        lat0 = Math.asin(P[n].v[1]) * 0.7;
      }
      setHover(n);
      loop.invalidate();
      if (liveRef.current) liveRef.current.textContent = n >= 0 ? [P[n].name, ...P[n].lines].join(". ") : "";
    };
    const onBlur = () => {
      aim = -1;
      setHover(-1);
    };

    const onDown = (e: PointerEvent) => {
      aim = -1;
      spinning = false;
      vLon = 0;
      vLat = 0;
      drag = { x: e.clientX, y: e.clientY, t: performance.now() };
      downAt = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) {
        if (e.pointerType === "mouse") {
          const n = pinAt(e);
          setHover(n);
          canvas.style.cursor = n >= 0 ? "pointer" : "";
        }
        return;
      }
      const now = performance.now();
      const dLon = -(e.clientX - drag.x) / R;
      const dLat = (e.clientY - drag.y) / R;
      lon0 += dLon;
      lat0 = Math.max(-1.2, Math.min(1.2, lat0 + dLat));
      // Smoothed velocity in rad/s for the flick.
      const s = Math.max(now - drag.t, 1) / 1000;
      vLon = vLon * 0.6 + (dLon / s) * 0.4;
      vLat = vLat * 0.6 + (dLat / s) * 0.4;
      drag = { x: e.clientX, y: e.clientY, t: now };
      hold = now + 2500;
      if (reduce) loop.invalidate();
    };
    const onUp = (e: PointerEvent) => {
      const tap = downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6;
      // A tap without a drag picks the pin under the finger.
      if (tap) setHover(pinAt(e));
      // Keep spinning only if the pointer was still moving when released.
      const fresh = drag && performance.now() - drag.t < 80;
      spinning = !reduce && !tap && !!fresh && Math.abs(vLon) + Math.abs(vLat) > 0.3;
      if (!spinning) {
        vLon = 0;
        vLat = 0;
      }
      hold = performance.now() + 2500;
      drag = null;
      downAt = null;
      canvas.style.cursor = "";
    };
    const onCancel = () => {
      drag = null;
      downAt = null;
      canvas.style.cursor = "";
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && document.activeElement !== canvas) setHover(-1);
    };
    // Labels are placed in viewport terms, so refresh them when the page scrolls under a still globe.
    const onScroll = () => loop.invalidate();

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("keydown", onKey);
    canvas.addEventListener("blur", onBlur);
    window.addEventListener("scroll", onScroll, { passive: true });

    const stopTheme = onThemeChange(() => {
      readColors();
      loop.invalidate();
    });

    const abort = new AbortController();
    fetch(LAND_URL, { signal: abort.signal })
      .then((r) => r.json() as Promise<number[]>)
      .then((pairs) => {
        const out = new Float32Array((pairs.length / 2) * 3);
        for (let i = 0, o = 0; i < pairs.length; i += 2, o += 3) {
          const v = vec(pairs[i], pairs[i + 1]);
          out[o] = v[0];
          out[o + 1] = v[1];
          out[o + 2] = v[2];
        }
        land = out;
        loop.invalidate();
      })
      .catch(() => {
        // The globe still works without land dots.
      });

    document.fonts?.ready.then(() => {
      // Remeasure the labels once the mono font is in.
      tag.pin = -1;
      tip.pin = -1;
      loop.invalidate();
    });

    return () => {
      abort.abort();
      loop.destroy();
      stopTheme();
        canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("keydown", onKey);
      canvas.removeEventListener("blur", onBlur);
      window.removeEventListener("scroll", onScroll);
    };
  }, [stops, reduce]);

  return (
    <figure className={`relative m-0 w-full min-w-0 ${className}`}>
      <div className="relative">
        <canvas
          ref={canvasRef}
          role="img"
          tabIndex={0}
          aria-label={`${label}. Use the arrow keys to step through the places.`}
          className="block aspect-square w-full cursor-grab touch-pan-y rounded-full"
        />
        <div ref={tagRef} aria-hidden="true" className={`${LABEL} text-fg`} />
        <div ref={tipRef} aria-hidden="true" className={LABEL} />
        <span ref={liveRef} aria-live="polite" className="sr-only" />
      </div>
      <figcaption className="mt-1 text-center text-balance font-mono text-[13px] text-mut">
        {/* Server render and first paint show the first stop, which is where the tour starts. */}
        <b ref={captionRef} className="font-medium text-fg">
          <CaptionPieces parts={stops[0] ? stopLabelParts(stops[0]) : []} />
        </b>
        <br />
        <span ref={countRef}>
          <CaptionPieces parts={placesSummaryParts(stops.slice(0, 1))} />
        </span>
        {note ? ` ${note}` : ""}
      </figcaption>
    </figure>
  );
}

/** The caption's first paint, in the same piece/layer shape the tour animates. */
function CaptionPieces({ parts }: { parts: string[] }) {
  return parts.map((text, k) => (
    <span key={k} className={CAPTION_PIECE}>
      <span className={CAPTION_LAYER}>{text}</span>
    </span>
  ));
}
