"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { placesSummary, stopLabel, type RouteStop } from "@/content/profile";
import { createCanvasLoop, cssVar, onThemeChange, useReducedMotion, type Surface } from "@/lib/canvas";

const LAND_URL = "/data/land-dots.json";
const D = Math.PI / 180;
/** ms spent flying between two cities, and resting on each one. */
const TRAVEL = 1500;
const STAY = 1500;
const ARC_STEPS = 48;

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

type EarthProps = {
  /** Stays in order. A place visited twice gets one pin. */
  stops: RouteStop[];
  /** Short line shown under the place count. */
  note?: string;
  /** Accessible description of the globe. */
  label?: string;
  className?: string;
};

/**
 * A dotted globe that flies through the cities once, then keeps the whole route drawn.
 * Drag to spin it, hover or tap a pin to see the city. With reduced motion it starts on the finished route.
 */
export function Earth({ stops, note, label = "Globe showing a route between cities", className = "" }: EarthProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  preload(LAND_URL, { as: "fetch", crossOrigin: "anonymous" });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || stops.length === 0) return;

    const C = stops.map((c) => ({ ...c, v: vec(c.lat, c.lon), la: c.lat * D, lo: c.lon * D }));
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
    const bump = C.map((c, j) => {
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
    let land = new Float32Array(0);

    let lon0 = C[0].lo;
    let lat0 = C[0].la * 0.7;
    let idx = 0;
    let t0: number | null = null;
    let prevNow = 0;
    let hold = 0;
    let drag: { x: number; y: number } | null = null;
    let cx = 0;
    let cy = 0;
    let R = 1;
    let shown = -1;
    /** The tour has reached the last city; the camera stops and the full route stays. */
    let done = false;
    /** Pin under the pointer, or -1. */
    let hover = -1;
    let downAt: { x: number; y: number } | null = null;

    const colors = { dot: "", fg: "", coral: "", font: "" };
    const readColors = () => {
      colors.dot = cssVar("--dot");
      colors.fg = cssVar("--fg");
      colors.coral = cssVar("--c-rgb");
      colors.font = `500 13px ${getComputedStyle(canvas).fontFamily}`;
    };
    readColors();

    const setLabel = (i: number) => {
      if (i === shown || !labelRef.current) return;
      shown = i;
      labelRef.current.textContent = stopLabel(C[i]);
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

    const arc = (ctx: CanvasRenderingContext2D, j: number, upto: number, alpha: number) => {
      const a = C[j - 1].v;
      const b = C[j].v;
      ctx.beginPath();
      let pen = false;
      for (let s = 0; s <= ARC_STEPS; s++) {
        const k = s / ARC_STEPS;
        if (k > upto) break;
        const m = slerp(a, b, k);
        const lift = 1 + (0.06 + bump[j] + (0.22 * m.w) / Math.PI) * Math.sin(Math.PI * k);
        const p = proj(m.v, lift);
        // Lifted points stay visible past the limb; hide only what is behind the globe's disc.
        if (p[2] < 0 && (p[0] - cx) ** 2 + (p[1] - cy) ** 2 < R * R) {
          pen = false;
          continue;
        }
        if (pen) ctx.lineTo(p[0], p[1]);
        else {
          ctx.moveTo(p[0], p[1]);
          pen = true;
        }
      }
      ctx.strokeStyle = `rgba(${colors.coral},${alpha})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    };

    const draw = ({ ctx, w, h }: Surface, p: number, all: boolean) => {
      const { dot, fg, coral } = colors;
      ctx.clearRect(0, 0, w, h);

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

      const lastLeg = all ? last : idx;
      for (let j = 1; j <= lastLeg; j++) {
        const live = j === idx && !all;
        arc(ctx, j, live ? p : 1, live ? 0.95 : 0.32);
      }

      const seenPin = P.map(() => false);
      for (let n = 0; n < C.length; n++) {
        if (all || n < idx || (n === idx && p >= 1) || n === 0) seenPin[pinOf[n]] = true;
      }
      for (let n = 0; n < P.length; n++) {
        const pt = proj(P[n].v);
        if (pt[2] < 0) continue;
        const seen = seenPin[n];
        ctx.fillStyle = seen ? `rgba(${coral},1)` : `rgba(${dot},.5)`;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], seen ? 3.4 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      const curIdx = all ? last : idx;
      const curPin = pinOf[curIdx];
      const cur = proj(C[curIdx].v);
      if ((p >= 1 || all) && cur[2] > 0) {
        const pulse = reduce ? 9 : 8 + 5 * Math.abs(Math.sin(performance.now() / 500));
        ctx.strokeStyle = `rgba(${coral},.55)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cur[0], cur[1], pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = colors.font;
        ctx.fillStyle = fg;
        if (hover !== curPin) ctx.fillText(C[curIdx].name, cur[0] + 16, cur[1] + 4);
      }

      if (hover >= 0) {
        const pin = P[hover];
        const hp = proj(pin.v);
        if (hp[2] >= 0) {
          if (hover !== curPin) {
            ctx.strokeStyle = `rgba(${coral},.55)`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(hp[0], hp[1], 7, 0, Math.PI * 2);
            ctx.stroke();
          }
          // Name, then one line per stay. Flip to the left near the right edge.
          ctx.font = colors.font;
          const lines = [pin.name, ...pin.lines];
          const tw = Math.max(...lines.map((l) => ctx.measureText(l).width));
          const left = hp[0] + 16 + tw > w;
          const x = left ? hp[0] - 16 - tw : hp[0] + 16;
          const y0 = Math.min(Math.max(hp[1] + 4 - ((lines.length - 1) * 16) / 2, 14), h - (lines.length - 1) * 16 - 4);
          lines.forEach((l, i) => {
            ctx.fillStyle = i === 0 ? fg : `rgba(${dot},.85)`;
            ctx.fillText(l, x, y0 + i * 16);
          });
        }
      }
    };

    const paintStill = (s: Surface) => {
      if (!done) {
        done = true;
        lon0 = -72 * D;
        lat0 = 12 * D;
      }
      setLabel(last);
      draw(s, 1, true);
    };

    const frame = (s: Surface, now: number) => {
      // Resume where we left off after the loop was paused.
      const dt = prevNow ? now - prevNow : 16.7;
      if (t0 !== null && dt > 250) t0 += dt;
      prevNow = now;
      if (done) {
        draw(s, 1, true);
        return;
      }
      if (t0 === null) t0 = now;

      let el = now - t0;
      let p = idx === 0 ? 1 : Math.min(el / TRAVEL, 1);
      if (idx === last && el > TRAVEL + STAY) {
        // Tour finished: leave everything drawn and hand the globe to the visitor.
        done = true;
        setLabel(last);
        draw(s, 1, true);
        return;
      }
      if (el > (idx === 0 ? STAY : TRAVEL + STAY)) {
        idx = (idx + 1) % C.length;
        t0 = now;
        el = 0;
        p = idx === 0 ? 1 : 0;
        setLabel(idx === 0 ? 0 : idx - 1);
      }
      if (p >= 1) setLabel(idx);

      if (!drag && now > hold) {
        const eased = p < 1 ? p * p * (3 - 2 * p) : 1;
        const tv = idx === 0 ? C[0].v : slerp(C[idx - 1].v, C[idx].v, eased).v;
        const tlo = Math.atan2(tv[0], tv[2]);
        const tla = Math.asin(tv[1]) * 0.7;
        let d = tlo - lon0;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        // Same feel as 6% per frame at 60fps, independent of refresh rate.
        const k = 1 - Math.pow(0.94, Math.min(dt, 100) / 16.7);
        lon0 += d * k;
        lat0 += (tla - lat0) * k;
      }
      draw(s, p, false);
    };

    const loop = createCanvasLoop(canvas, {
      animate: !reduce,
      resize: ({ w, h }) => {
        R = w * 0.4;
        cx = w / 2;
        cy = h / 2;
      },
      paint: (s) => (reduce ? paintStill(s) : draw(s, done || idx === 0 ? 1 : 0, done)),
      frame,
    });

    /** Nearest visible pin within reach of the pointer, or -1. */
    const pinAt = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const reach = e.pointerType === "mouse" ? 10 : 18;
      let best = -1;
      let bestD = reach * reach;
      for (let n = 0; n < P.length; n++) {
        const pt = proj(P[n].v);
        if (pt[2] < 0) continue;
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

    const onDown = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY };
      downAt = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) {
        if (e.pointerType === "mouse") setHover(pinAt(e));
        return;
      }
      lon0 -= (e.clientX - drag.x) / R;
      lat0 = Math.max(-1.2, Math.min(1.2, lat0 + (e.clientY - drag.y) / R));
      drag = { x: e.clientX, y: e.clientY };
      hold = performance.now() + 2500;
      if (reduce) loop.invalidate();
    };
    const onUp = (e: PointerEvent) => {
      // A tap without a drag picks the pin under the finger.
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6) setHover(pinAt(e));
      drag = null;
      downAt = null;
    };
    const onCancel = () => {
      drag = null;
      downAt = null;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") setHover(-1);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    canvas.addEventListener("pointerleave", onLeave);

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
      readColors();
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
    };
  }, [stops, reduce]);

  return (
    <figure className={`relative m-0 w-full min-w-0 ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block aspect-square w-full cursor-grab touch-pan-y font-mono active:cursor-grabbing"
      />
      <figcaption className="mt-1 text-center text-balance font-mono text-[13px] text-mut">
        <b ref={labelRef} className="font-medium text-fg">
          {stops[0] ? stopLabel(stops[0]) : ""}
        </b>
        <br />
        {placesSummary(stops)}
        {note ? ` ${note}` : ""}
      </figcaption>
    </figure>
  );
}
