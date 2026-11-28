"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createCanvasLoop, cssVar, onThemeChange, type Surface } from "@/lib/canvas";
import { panel } from "../_components/styles";
import { BOARD, KEYS, TICK, newGame, tick, turn, type Direction, type Game, type Status } from "./game";

const SWIPE_MIN = 24;

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game>(newGame());
  const statusRef = useRef<Status>("ready");
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState<Status>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  const go = useCallback((next: Status) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const start = useCallback(() => {
    gameRef.current = newGame();
    setScore(0);
    go("playing");
  }, [go]);

  /** Handles a direction from any input: keys, swipe or the on-screen pad. */
  const steer = useCallback(
    (dir: Direction) => {
      const s = statusRef.current;
      if (s === "ready" || s === "over") {
        start();
      } else if (s === "paused") {
        go("playing");
      }
      turn(gameRef.current, dir);
    },
    [go, start],
  );

  const togglePause = useCallback(() => {
    const s = statusRef.current;
    if (s === "playing") go("paused");
    else if (s === "paused") go("playing");
    else start();
  }, [go, start]);

  // Keyboard: arrows or WASD to move, space or P to pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;

      const dir = KEYS[e.key];
      if (dir) {
        e.preventDefault();
        steer(dir);
        return;
      }
      const onButton = t instanceof HTMLButtonElement;
      if ((e.key === " " && !onButton) || e.key === "p" || e.key === "P") {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steer, togglePause]);

  // Pause when the tab is hidden so the game does not jump ahead on return.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && statusRef.current === "playing") go("paused");
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [go]);

  const playing = status === "playing";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const colors = { dot: "", coral: "", v: "" };
    const readColors = () => {
      colors.dot = cssVar("--dot");
      colors.coral = cssVar("--c-rgb");
      colors.v = cssVar("--v");
    };
    readColors();

    const draw = ({ ctx, w, h }: Surface) => {
      const g = gameRef.current;
      const cell = w / BOARD;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = `rgba(${colors.dot},.16)`;
      for (let y = 0; y < BOARD; y++) {
        for (let x = 0; x < BOARD; x++) {
          ctx.fillRect((x + 0.5) * cell - 1, (y + 0.5) * cell - 1, 2, 2);
        }
      }

      ctx.fillStyle = `rgba(${colors.coral},1)`;
      ctx.beginPath();
      ctx.arc((g.food.x + 0.5) * cell, (g.food.y + 0.5) * cell, cell * 0.32, 0, Math.PI * 2);
      ctx.fill();

      const pad = Math.max(1, cell * 0.08);
      ctx.fillStyle = colors.v;
      for (let i = g.snake.length - 1; i >= 0; i--) {
        const s = g.snake[i];
        ctx.globalAlpha = i === 0 ? 1 : Math.max(0.45, 0.85 - i * 0.02);
        ctx.beginPath();
        ctx.roundRect(s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.25);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let last = 0;
    let acc = 0;

    const loop = createCanvasLoop(canvas, {
      animate: playing,
      paint: draw,
      frame: (s, now) => {
        // A long gap means the loop was paused, so do not catch up on missed moves.
        const dt = last ? now - last : 0;
        last = now;
        acc += dt > 250 ? 0 : dt;
        const g = gameRef.current;
        while (acc >= TICK && statusRef.current === "playing") {
          acc -= TICK;
          if (!tick(g)) {
            go("over");
            setBest((b) => Math.max(b, g.score));
            break;
          }
          setScore(g.score);
        }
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
  }, [playing, go]);

  const onPointerDown = (e: React.PointerEvent) => {
    swipeRef.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const from = swipeRef.current;
    swipeRef.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
    if (Math.abs(dx) > Math.abs(dy)) steer(dx > 0 ? "right" : "left");
    else steer(dy > 0 ? "down" : "up");
  };

  return (
    <div className="mx-auto w-full max-w-[480px]">
      <div className="mb-3 flex items-baseline justify-between font-mono text-sm">
        <p>
          <span className="text-mut">Score</span> <b className="font-medium tabular-nums">{score}</b>
        </p>
        <p>
          <span className="text-mut">Best</span> <b className="font-medium tabular-nums">{best}</b>
        </p>
      </div>

      <div className={`${panel} relative aspect-square w-full overflow-hidden`}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Snake board, ${BOARD} by ${BOARD}. Score ${score}.`}
          className="block size-full touch-none select-none"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeRef.current = null)}
        />
        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[color-mix(in_srgb,var(--card)_72%,transparent)] p-6 text-center backdrop-blur-[2px]">
            <p className="font-display text-2xl font-bold">
              {status === "ready" ? "Ready?" : status === "paused" ? "Paused" : "Game over"}
            </p>
            {status === "over" && <p className="text-mut">You got {score}.</p>}
            <button type="button" className="btn" onClick={status === "paused" ? () => go("playing") : start}>
              {status === "ready" ? "Start" : status === "paused" ? "Resume" : "Play again"}
            </button>
            <p className="max-w-[30ch] text-[13px] text-mut">
              Arrows or WASD to move. Space to pause. On a phone, swipe on the board or use the pad.
            </p>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {status === "over" ? `Game over. Score ${score}.` : status === "paused" ? "Paused." : ""}
      </p>

      <div className="mt-5 flex items-center justify-between gap-4">
        <button type="button" className="btn btn-ghost" onClick={togglePause} disabled={status === "over"}>
          {playing ? "Pause" : status === "paused" ? "Resume" : "Start"}
        </button>
        <Pad onPress={steer} />
      </div>
    </div>
  );
}

const PAD_BTN =
  "grid size-12 place-items-center rounded-xl border border-line bg-card text-fg transition-colors duration-200 hover:border-[color-mix(in_srgb,var(--fg)_35%,var(--line))] active:bg-[color-mix(in_srgb,var(--v)_18%,var(--card))]";

function Pad({ onPress }: { onPress: (d: Direction) => void }) {
  const btn = (dir: Direction, label: string, rotate: number, area: string) => (
    <button
      type="button"
      aria-label={label}
      className={`${PAD_BTN} ${area}`}
      // Fire on press, not release, so the pad feels quick.
      onPointerDown={(e) => {
        e.preventDefault();
        onPress(dir);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPress(dir);
        }
      }}
    >
      <svg viewBox="0 0 24 24" className="size-5" style={{ rotate: `${rotate}deg` }} aria-hidden="true">
        <path d="M12 6l7 10H5z" fill="currentColor" />
      </svg>
    </button>
  );

  return (
    <div role="group" aria-label="Direction pad" className="grid touch-none grid-cols-3 gap-1.5 pointer-fine:hidden">
      {btn("up", "Up", 0, "col-start-2")}
      {btn("left", "Left", -90, "col-start-1 row-start-2")}
      {btn("down", "Down", 180, "col-start-2 row-start-2")}
      {btn("right", "Right", 90, "col-start-3 row-start-2")}
    </div>
  );
}
