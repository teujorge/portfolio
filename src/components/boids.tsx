"use client";

import { useEffect, useRef } from "react";
import { createCanvasLoop, cssVar, onThemeChange, useReducedMotion, type Surface } from "@/lib/canvas";

type Boid = { x: number; y: number; vx: number; vy: number };

/** Neighbors closer than this (squared px) steer together; closer than SEPARATE push apart. */
const VIEW = 70 * 70;
const SEPARATE = 22 * 22;
/** Cursor scare radius, squared px. */
const SCARE = 126 * 126;
const MIN_SPEED = 0.9;
const MAX_SPEED = 2.4;
const EDGE = 10;

type BoidsProps = {
  /** How many birds. Scaled down on small canvases so density stays similar. */
  count?: number;
  /** Alpha of each bird, 0 to 1. */
  opacity?: number;
  /** Scatter away from the pointer when it moves over the parent element. */
  interactive?: boolean;
  className?: string;
};

/**
 * A small flock in plain Canvas 2D. Fills its positioned parent and sits behind content.
 * With reduced motion it draws one still frame.
 */
export function Boids({ count = 80, opacity = 0.3, interactive = true, className = "" }: BoidsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let B: Boid[] = [];
    let mouse: { x: number; y: number } | null = null;
    let color = "";
    let prevNow = 0;
    const readColor = () => {
      color = `rgba(${cssVar("--dot")},${opacity})`;
    };
    readColor();

    const seed = ({ w, h }: Surface) => {
      // About 80 birds on a 1040x360 strip, fewer on phones.
      const n = Math.max(12, Math.min(count, Math.round((count * w * h) / (1040 * 360))));
      if (B.length === n) return;
      B = Array.from({ length: n }, () => {
        const a = Math.random() * Math.PI * 2;
        return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(a), vy: Math.sin(a) };
      });
    };

    const step = ({ w, h }: Surface, k: number) => {
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        let sx = 0, sy = 0, ax = 0, ay = 0, px = 0, py = 0, n = 0;
        for (let j = 0; j < B.length; j++) {
          if (i === j) continue;
          const o = B[j];
          const dx = o.x - b.x;
          const dy = o.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < VIEW) {
            n++;
            px += o.x;
            py += o.y;
            ax += o.vx;
            ay += o.vy;
            if (d2 < SEPARATE) {
              sx -= dx;
              sy -= dy;
            }
          }
        }
        if (n) {
          b.vx += ((px / n - b.x) * 0.0006 + (ax / n - b.vx) * 0.04 + sx * 0.012) * k;
          b.vy += ((py / n - b.y) * 0.0006 + (ay / n - b.vy) * 0.04 + sy * 0.012) * k;
        }
        if (mouse) {
          const mx = b.x - mouse.x;
          const my = b.y - mouse.y;
          const md = mx * mx + my * my;
          if (md < SCARE) {
            const f = (14 / (Math.sqrt(md) + 8)) * 0.03 * k;
            b.vx += mx * f;
            b.vy += my * f;
          }
        }
        const sp = Math.hypot(b.vx, b.vy) || 1;
        const t = Math.min(Math.max(sp, MIN_SPEED), MAX_SPEED);
        b.vx = (b.vx / sp) * t;
        b.vy = (b.vy / sp) * t;
        b.x += b.vx * k;
        b.y += b.vy * k;
        if (b.x < -EDGE) b.x = w + EDGE;
        else if (b.x > w + EDGE) b.x = -EDGE;
        if (b.y < -EDGE) b.y = h + EDGE;
        else if (b.y > h + EDGE) b.y = -EDGE;
      }
    };

    const draw = ({ ctx, w, h }: Surface) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const b of B) {
        const a = Math.atan2(b.vy, b.vx);
        const c = Math.cos(a);
        const s = Math.sin(a);
        // Arrowhead pointing along the velocity.
        ctx.beginPath();
        ctx.moveTo(b.x + 7 * c, b.y + 7 * s);
        ctx.lineTo(b.x - 5 * c - 3.6 * s, b.y - 5 * s + 3.6 * c);
        ctx.lineTo(b.x - 3 * c, b.y - 3 * s);
        ctx.lineTo(b.x - 5 * c + 3.6 * s, b.y - 5 * s - 3.6 * c);
        ctx.closePath();
        ctx.fill();
      }
    };

    const loop = createCanvasLoop(canvas, {
      animate: !reduce,
      resize: seed,
      paint: draw,
      frame: (s, now) => {
        // Steps are tuned for 60fps; scale by real frame time, capped after a pause.
        const k = prevNow ? Math.min((now - prevNow) / 16.7, 3) : 1;
        prevNow = now;
        step(s, k);
        draw(s);
      },
    });

    const host = canvas.parentElement;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => {
      mouse = null;
    };
    if (interactive && host) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }

    const stopTheme = onThemeChange(() => {
      readColor();
      loop.invalidate();
    });

    return () => {
      loop.destroy();
      stopTheme();
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
    };
  }, [count, opacity, interactive, reduce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 block size-full ${className}`}
    />
  );
}
