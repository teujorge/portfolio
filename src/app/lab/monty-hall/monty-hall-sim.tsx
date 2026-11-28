"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/canvas";
import { field, panel, smallBtn } from "../_components/styles";

const MAX = 100_000;
/** Roughly how many frames a run takes when animated. */
const FRAMES = 150;

type Tally = { played: number; total: number; switchWins: number; stayWins: number };

const EMPTY: Tally = { played: 0, total: 0, switchWins: 0, stayWins: 0 };

/** Plays one game. Returns which strategy won it. */
function playOnce(): "switch" | "stay" {
  const prize = Math.floor(Math.random() * 3);
  const pick = Math.floor(Math.random() * 3);
  // The host opens a door that is not yours and not the prize.
  const options = [0, 1, 2].filter((d) => d !== pick && d !== prize);
  const opened = options[Math.floor(Math.random() * options.length)];
  const switched = [0, 1, 2].find((d) => d !== pick && d !== opened);
  return switched === prize ? "switch" : "stay";
}

function playMany(t: Tally, n: number): Tally {
  let { switchWins, stayWins } = t;
  for (let i = 0; i < n; i++) {
    if (playOnce() === "switch") switchWins++;
    else stayWins++;
  }
  return { ...t, played: t.played + n, switchWins, stayWins };
}

function pct(wins: number, played: number) {
  return played ? (wins / played) * 100 : 0;
}

export function MontyHallSim() {
  const [input, setInput] = useState("1000");
  const [tally, setTally] = useState<Tally>(EMPTY);
  const [running, setRunning] = useState(false);
  const rafRef = useRef(0);
  const reduce = useReducedMotion();
  const id = useId();

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    setRunning(false);
  };

  const run = () => {
    const total = Math.max(1, Math.min(MAX, Math.floor(Number(input)) || 1000));
    setInput(String(total));
    const start: Tally = { ...EMPTY, total };

    if (reduce) {
      setTally(playMany(start, total));
      return;
    }

    const batch = Math.max(1, Math.ceil(total / FRAMES));
    let t = start;
    setTally(t);
    setRunning(true);
    const frame = () => {
      t = playMany(t, Math.min(batch, t.total - t.played));
      setTally(t);
      if (t.played < t.total) rafRef.current = requestAnimationFrame(frame);
      else {
        rafRef.current = 0;
        setRunning(false);
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  const reset = () => {
    stop();
    setTally(EMPTY);
  };

  const done = !running && tally.played > 0;
  const switchPct = pct(tally.switchWins, tally.played);
  const stayPct = pct(tally.stayWins, tally.played);

  return (
    <div>
      <div className={`${panel} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <label htmlFor={`${id}-games`} className="block text-sm font-medium">
              Games to play
            </label>
            <input
              id={`${id}-games`}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX}
              step={1}
              value={input}
              disabled={running}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !running) run();
              }}
              className={`${field} mt-2 w-32`}
            />
          </div>
          <p className="font-mono text-sm text-mut tabular-nums" aria-live="polite" aria-atomic="true">
            {tally.total ? `${tally.played.toLocaleString("en-US")} / ${tally.total.toLocaleString("en-US")} played` : "Nothing played yet"}
          </p>
        </div>

        <div className="mt-7 space-y-5">
          <Result label="Always switch" wins={tally.switchWins} percent={switchPct} color="bg-v" />
          <Result label="Always stay" wins={tally.stayWins} percent={stayPct} color="bg-c" />
        </div>
        <p className="mt-4 font-mono text-xs text-mut">Ticks mark 1/3 and 2/3.</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        {running ? (
          <button type="button" className="btn" onClick={stop}>
            Stop
          </button>
        ) : (
          <button type="button" className="btn" onClick={run}>
            {tally.played ? "Run again" : "Run"}
          </button>
        )}
        <button type="button" className={smallBtn} onClick={reset} disabled={tally.played === 0 && !running}>
          Reset
        </button>
      </div>

      {done && (
        <section aria-labelledby={`${id}-why`} className="mt-10 max-w-[62ch] border-t border-line pt-8">
          <h2 id={`${id}-why`} className="label mb-4">
            Why switching wins
          </h2>
          <div className="space-y-3 text-mut">
            <p>
              {switchPct > 55
                ? `Switching won ${Math.round(switchPct)}% of the time. That is the famous result.`
                : "The numbers are still noisy. Try more games and switching will pull ahead."}
            </p>
            <p>
              Your first pick is right 1 time in 3. So 2 times in 3, the car is behind one of the other two doors.
            </p>
            <p>
              The host knows where the car is and always opens a goat door from those two. That doesn&apos;t change
              your first pick. It just leaves the car behind the last closed door whenever you started wrong.
            </p>
            <p>So staying wins about 33% of the time and switching wins about 67%. Always switch.</p>
          </div>
        </section>
      )}
    </div>
  );
}

function Result({ label, wins, percent, color }: { label: string; wins: number; percent: number; color: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-mut tabular-nums">
          {wins.toLocaleString("en-US")} wins · <b className="font-medium text-fg">{percent.toFixed(1)}%</b>
        </span>
      </div>
      <div
        role="meter"
        aria-label={`${label} win rate`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="relative mt-2 h-3 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--line)_70%,transparent)]"
      >
        <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
        <i aria-hidden="true" className="absolute inset-y-0 left-1/3 w-px bg-bg" />
        <i aria-hidden="true" className="absolute inset-y-0 left-2/3 w-px bg-bg" />
      </div>
    </div>
  );
}
