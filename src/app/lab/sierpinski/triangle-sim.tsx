"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createCanvasLoop, cssVar, onThemeChange, useReducedMotion, type Surface } from "@/lib/canvas";
import { field, panel, smallBtn } from "../_components/styles";

const MAX = 100_000;
const DEFAULT = 5000;
/** Roughly how many frames a run takes when animated. */
const FRAMES = 180;

/** Triangle corners in 0..1 space. */
const CORNERS: [number, number][] = [
  [0.5, 0.06],
  [0.05, 0.94],
  [0.95, 0.94],
];

type Run = {
  pts: Float32Array;
  count: number;
  total: number;
  x: number;
  y: number;
};

function emptyRun(): Run {
  return { pts: new Float32Array(0), count: 0, total: 0, x: 0, y: 0 };
}

function freshRun(total: number): Run {
  const run = { pts: new Float32Array(total * 2), count: 0, total, x: Math.random(), y: Math.random() };
  // A few unrecorded jumps pull the random start onto the triangle, so no stray dots.
  for (let i = 0; i < 12; i++) {
    const c = CORNERS[Math.floor(Math.random() * 3)];
    run.x = (run.x + c[0]) / 2;
    run.y = (run.y + c[1]) / 2;
  }
  return run;
}

/** Adds up to n points with the chaos game: jump halfway to a random corner. */
function grow(run: Run, n: number) {
  const end = Math.min(run.total, run.count + n);
  for (let i = run.count; i < end; i++) {
    const c = CORNERS[Math.floor(Math.random() * 3)];
    run.x = (run.x + c[0]) / 2;
    run.y = (run.y + c[1]) / 2;
    run.pts[i * 2] = run.x;
    run.pts[i * 2 + 1] = run.y;
  }
  run.count = end;
}

export function TriangleSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // No randomness during render, so the server and client agree.
  const runRef = useRef<Run>(emptyRun());
  const loopRef = useRef<{ invalidate: () => void } | null>(null);
  const [input, setInput] = useState(String(DEFAULT));
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);
  const [total, setTotal] = useState(0);
  const reduce = useReducedMotion();
  const id = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const colors = { dot: "", coral: "" };
    const readColors = () => {
      colors.dot = cssVar("--dot");
      colors.coral = cssVar("--c-rgb");
    };
    readColors();

    let drawn = 0;
    let dirty = false;

    const drawPoints = ({ ctx, w, h }: Surface, from: number, to: number) => {
      const pts = runRef.current.pts;
      ctx.fillStyle = `rgba(${colors.dot},.72)`;
      for (let i = from; i < to; i++) {
        ctx.fillRect(pts[i * 2] * w - 0.6, pts[i * 2 + 1] * h - 0.6, 1.2, 1.2);
      }
    };

    const drawCorners = ({ ctx, w, h }: Surface) => {
      ctx.fillStyle = `rgba(${colors.coral},1)`;
      for (const [x, y] of CORNERS) {
        ctx.beginPath();
        ctx.arc(x * w, y * h, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const paint = (s: Surface) => {
      s.ctx.clearRect(0, 0, s.w, s.h);
      drawPoints(s, 0, runRef.current.count);
      drawCorners(s);
      drawn = runRef.current.count;
      dirty = false;
    };

    const loop = createCanvasLoop(canvas, {
      animate: running,
      paint,
      // A resize clears the canvas; mid-run the loop skips paint(), so redraw everything next frame.
      resize: () => {
        dirty = true;
      },
      frame: (s) => {
        const run = runRef.current;
        grow(run, Math.max(1, Math.ceil(run.total / FRAMES)));
        if (dirty) paint(s);
        else {
          // Only draw the new points. Corners go on top again.
          drawPoints(s, drawn, run.count);
          drawCorners(s);
          drawn = run.count;
        }
        setCount(run.count);
        if (run.count >= run.total) setRunning(false);
      },
    });
    loopRef.current = loop;

    const stopTheme = onThemeChange(() => {
      readColors();
      dirty = true;
      loop.invalidate();
    });

    return () => {
      loop.destroy();
      loopRef.current = null;
      stopTheme();
    };
  }, [running]);

  const start = () => {
    const run = runRef.current;
    // Resume a stopped run, otherwise start over.
    if (run.count > 0 && run.count < run.total) {
      setRunning(true);
      return;
    }
    const n = Math.max(1, Math.min(MAX, Math.floor(Number(input)) || DEFAULT));
    setInput(String(n));
    runRef.current = freshRun(n);
    setTotal(n);
    if (reduce) {
      grow(runRef.current, n);
      setCount(n);
      loopRef.current?.invalidate();
      return;
    }
    setCount(0);
    loopRef.current?.invalidate();
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    runRef.current = emptyRun();
    setCount(0);
    setTotal(0);
    loopRef.current?.invalidate();
  };

  const paused = !running && count > 0 && count < total;

  return (
    <div>
      <div className={`${panel} mx-auto w-full max-w-[600px] p-3 sm:p-4`}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Chaos game drawing with ${count.toLocaleString("en-US")} points`}
          className="block aspect-square w-full"
        />
      </div>

      <div className="mx-auto mt-6 flex w-full max-w-[600px] flex-wrap items-end justify-between gap-4">
        <div>
          <label htmlFor={`${id}-points`} className="block text-sm font-medium">
            Points
          </label>
          <input
            id={`${id}-points`}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX}
            step={1}
            value={input}
            disabled={running || paused}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !running) start();
            }}
            className={`${field} mt-2 w-32`}
          />
        </div>
        <p className="font-mono text-sm text-mut tabular-nums" aria-live="polite" aria-atomic="true">
          {running ? "Drawing" : `${count.toLocaleString("en-US")} / ${(total || Number(input) || 0).toLocaleString("en-US")}`}
        </p>
      </div>

      <div className="mx-auto mt-5 flex w-full max-w-[600px] flex-wrap gap-2.5">
        {running ? (
          <button type="button" className="btn" onClick={() => setRunning(false)}>
            Pause
          </button>
        ) : (
          <button type="button" className="btn" onClick={start}>
            {paused ? "Resume" : count > 0 ? "Draw again" : "Start"}
          </button>
        )}
        <button type="button" className={smallBtn} onClick={reset} disabled={count === 0 && !running}>
          Clear
        </button>
      </div>
    </div>
  );
}
