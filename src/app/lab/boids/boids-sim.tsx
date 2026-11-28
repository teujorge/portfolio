"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createCanvasLoop, cssVar, onThemeChange, useReducedMotion, type Surface } from "@/lib/canvas";
import { Slider } from "@/components/ui/slider";
import { panel, smallBtn } from "../_components/styles";
import { flockSize, spawn, step, type Boid, type Weights } from "./flock";

const DEFAULTS: Weights = { alignment: 1, cohesion: 1, separation: 1.25 };
const SIZE = 7;
const WING = (Math.PI * 3) / 4;

const SLIDERS: { key: keyof Weights; label: string; hint: string }[] = [
  { key: "alignment", label: "Alignment", hint: "Head the same way as your neighbors." },
  { key: "cohesion", label: "Cohesion", hint: "Move toward the middle of the group." },
  { key: "separation", label: "Separation", hint: "Keep a little personal space." },
];

export function BoidsSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flockRef = useRef<Boid[]>([]);
  const weightsRef = useRef<Weights>(DEFAULTS);
  const sizeRef = useRef({ w: 0, h: 0 });
  const [weights, setWeights] = useState<Weights>(DEFAULTS);
  // null until the visitor presses play or pause. Until then reduced motion decides.
  const [choice, setChoice] = useState<boolean | null>(null);
  const [seed, setSeed] = useState(0);
  const reduce = useReducedMotion();
  const playing = choice ?? !reduce;
  const id = useId();

  useEffect(() => {
    weightsRef.current = weights;
  }, [weights]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const colors = { dot: "", coral: "" };
    const readColors = () => {
      colors.dot = cssVar("--dot");
      colors.coral = cssVar("--c-rgb");
    };
    readColors();

    let last = 0;

    const draw = ({ ctx, w, h }: Surface) => {
      ctx.clearRect(0, 0, w, h);
      const flock = flockRef.current;
      for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = pass === 0 ? `rgba(${colors.dot},.8)` : `rgba(${colors.coral},.95)`;
        ctx.beginPath();
        for (let i = 0; i < flock.length; i++) {
          // Every 14th boid is coral, for a bit of color.
          if ((i % 14 === 0) !== (pass === 1)) continue;
          const b = flock[i];
          const a = Math.atan2(b.vy, b.vx);
          ctx.moveTo(b.x + SIZE * Math.cos(a), b.y + SIZE * Math.sin(a));
          ctx.lineTo(b.x + SIZE * Math.cos(a + WING), b.y + SIZE * Math.sin(a + WING));
          ctx.lineTo(b.x - SIZE * 0.3 * Math.cos(a), b.y - SIZE * 0.3 * Math.sin(a));
          ctx.lineTo(b.x + SIZE * Math.cos(a - WING), b.y + SIZE * Math.sin(a - WING));
          ctx.closePath();
        }
        ctx.fill();
      }
    };

    const loop = createCanvasLoop(canvas, {
      animate: playing,
      resize: ({ w, h }) => {
        const prev = sizeRef.current;
        if (flockRef.current.length === 0) {
          flockRef.current = spawn(flockSize(w, h), w, h);
        } else if (prev.w && prev.h && (prev.w !== w || prev.h !== h)) {
          // Keep the flock spread the same way when the box changes size.
          for (const b of flockRef.current) {
            b.x *= w / prev.w;
            b.y *= h / prev.h;
          }
        }
        sizeRef.current = { w, h };
      },
      paint: draw,
      frame: (s, now) => {
        // Clamp so a long pause does not teleport the flock.
        const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
        last = now;
        step(flockRef.current, weightsRef.current, s.w, s.h, dt);
        draw(s);
      },
    });

    const stopTheme = onThemeChange(() => {
      readColors();
      loop.invalidate();
    });

    return () => {
      loop.destroy();
      stopTheme();
    };
  }, [playing, seed]);

  const scatter = () => {
    const { w, h } = sizeRef.current;
    flockRef.current = w && h ? spawn(flockSize(w, h), w, h) : [];
    setSeed((n) => n + 1);
  };

  return (
    <div>
      <div className={`${panel} relative overflow-hidden`}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A flock of small arrow shapes moving together"
          className="block h-[min(68svh,560px)] min-h-[320px] w-full"
        />
        {!playing && (
          <p className="pointer-events-none absolute right-3 bottom-3 rounded-md border border-line bg-card px-2 py-0.5 font-mono text-xs text-mut">
            Paused
          </p>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-3">
        {SLIDERS.map(({ key, label, hint }) => (
          <div key={key} className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <span id={`${id}-${key}`} className="text-sm font-medium">
                {label}
              </span>
              <output aria-hidden="true" className="font-mono text-sm text-mut tabular-nums">
                {weights[key].toFixed(1)}
              </output>
            </div>
            <Slider
              min={0}
              max={2}
              step={0.1}
              value={[weights[key]]}
              onValueChange={([v]) => setWeights((wt) => ({ ...wt, [key]: v }))}
              thumbProps={{
                "aria-labelledby": `${id}-${key}`,
                "aria-describedby": `${id}-${key}-hint`,
                "aria-valuetext": weights[key].toFixed(1),
              }}
              className="mt-1"
            />
            <p id={`${id}-${key}-hint`} className="mt-1 text-[13px] text-mut">
              {hint}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button type="button" className="btn" onClick={() => setChoice(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className={smallBtn} onClick={scatter}>
          Scatter
        </button>
        <button type="button" className={smallBtn} onClick={() => setWeights(DEFAULTS)}>
          Reset sliders
        </button>
      </div>
    </div>
  );
}
