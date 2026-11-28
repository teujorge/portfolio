"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cssVar, onThemeChange, useReducedMotion } from "@/lib/canvas";
import { panel, smallBtn } from "../_components/styles";
import { DEFAULTS, LIMITS, hexToRgba, toQuery, type BubbleSettings, type Rgba } from "./settings";

type Shape = typeof DEFAULTS;
type Palette = "theme" | "random" | "custom";

const MAX_COLORS = 6;
const TEAL = "#21c6c0";
/** Wait a moment after the last change before reloading the frame. */
const SETTLE_MS = 250;

function toColors(hexes: string[]): Rgba[] {
  return hexes.map((h) => hexToRgba(h)).filter((c): c is Rgba => c !== null);
}

// The theme accents, read from CSS so they follow light and dark.
function themeSnapshot() {
  return `${cssVar("--v")}|${cssVar("--c")}`;
}
function subscribeTheme(cb: () => void) {
  return onThemeChange(cb);
}

// Pause when the tab is hidden: the frame is removed, which stops its loop.
function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

export function BubblesLab() {
  const id = useId();
  const reduce = useReducedMotion();
  // null until the visitor flips the switch. Until then reduced motion decides.
  const [choice, setChoice] = useState<boolean | null>(null);
  const animate = choice ?? !reduce;
  const hidden = useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
  const theme = useSyncExternalStore(subscribeTheme, themeSnapshot, () => "");

  const [draft, setDraft] = useState<Shape>(DEFAULTS);
  const [applied, setApplied] = useState<Shape>(DEFAULTS);
  const [palette, setPalette] = useState<Palette>("theme");
  const [custom, setCustom] = useState<string[]>(["#8b6cff", "#ff7a4d", TEAL]);
  const [customApplied, setCustomApplied] = useState(custom);
  const latest = useRef({ draft, custom });
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    latest.current = { draft, custom };
  }, [draft, custom]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /**
   * Sliders and color pickers change the controls live. The frame reloads a moment
   * after the last change, since every reload restarts the package.
   */
  const commit = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setApplied(latest.current.draft);
      setCustomApplied(latest.current.custom);
    }, SETTLE_MS);
  };

  const editCustom = (next: (cs: string[]) => string[]) => {
    setCustom(next);
    commit();
  };

  const set = (patch: Partial<Shape>) => setDraft((d) => ({ ...d, ...patch }));

  const themeColors = theme
    ? toColors(theme.split("|").concat(TEAL))
    : [];
  const colors: Rgba[] =
    palette === "theme"
      ? themeColors
      : palette === "custom"
        ? toColors(customApplied)
        : [];

  const settings: BubbleSettings = { ...applied, colors };
  const src = `/embed/bubbles?${toQuery(settings)}`;
  const running = animate && !hidden;

  const reset = () => {
    window.clearTimeout(timer.current);
    setDraft(DEFAULTS);
    setApplied(DEFAULTS);
    setPalette("theme");
  };

  return (
    <div>
      {/* Full-bleed background, behind everything on the page. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {/* Nothing until the theme colors are known, so the frame loads once. */}
        {!theme ? null : running ? (
          <iframe key={src} src={src} title="Bubbles background" tabIndex={-1} className="size-full border-0" />
        ) : (
          <StillBubbles settings={settings} />
        )}
      </div>

      <div
        className={`${panel} max-w-[560px] bg-[color-mix(in_srgb,var(--card)_86%,transparent)] p-5 sm:p-6`}
      >
        <div className="flex items-center justify-between gap-4">
          <label htmlFor={`${id}-animate`} className="text-sm font-medium">
            Animate
          </label>
          <Switch id={`${id}-animate`} checked={animate} onCheckedChange={setChoice} />
        </div>
        <p className="mt-1 text-[13px] text-mut">
          {reduce && !animate
            ? "Off because your system asks for less motion. A still version shows instead."
            : animate
              ? "Runs only while this tab is open."
              : "Paused. A still version shows instead."}
        </p>

        <div className="mt-6 space-y-5">
          <Field id={`${id}-n`} label="Quantity" value={String(draft.quantity)}>
            <Slider
              {...LIMITS.quantity}
              value={[draft.quantity]}
              onValueChange={([v]) => set({ quantity: v })}
              onValueCommit={commit}
              thumbProps={{ "aria-labelledby": `${id}-n` }}
            />
          </Field>
          <Field id={`${id}-b`} label="Blur" value={`${draft.blur} px`}>
            <Slider
              {...LIMITS.blur}
              value={[draft.blur]}
              onValueChange={([v]) => set({ blur: v })}
              onValueCommit={commit}
              thumbProps={{ "aria-labelledby": `${id}-b`, "aria-valuetext": `${draft.blur} pixels` }}
            />
          </Field>
          <Field id={`${id}-s`} label="Speed" value={`${draft.minSpeed} to ${draft.maxSpeed} px/s`}>
            <Slider
              {...LIMITS.speed}
              minStepsBetweenThumbs={1}
              value={[draft.minSpeed, draft.maxSpeed]}
              onValueChange={([a, b]) => set({ minSpeed: a, maxSpeed: b })}
              onValueCommit={commit}
              thumbProps={(i) => ({ "aria-label": i === 0 ? "Slowest speed" : "Fastest speed" })}
            />
          </Field>
          <Field id={`${id}-z`} label="Size" value={`${draft.minSize} to ${draft.maxSize}% of the width`}>
            <Slider
              {...LIMITS.size}
              minStepsBetweenThumbs={1}
              value={[draft.minSize, draft.maxSize]}
              onValueChange={([a, b]) => set({ minSize: a, maxSize: b })}
              onValueCommit={commit}
              thumbProps={(i) => ({ "aria-label": i === 0 ? "Smallest size" : "Largest size" })}
            />
          </Field>

          <div>
            <p id={`${id}-colors`} className="text-sm font-medium">
              Colors
            </p>
            <Tabs value={palette} onValueChange={(v) => setPalette(v as Palette)} className="mt-2">
              <TabsList aria-labelledby={`${id}-colors`}>
                <TabsTrigger value="theme">Theme</TabsTrigger>
                <TabsTrigger value="random">Random</TabsTrigger>
                <TabsTrigger value="custom">Custom</TabsTrigger>
              </TabsList>
              <TabsContent value="theme" className="text-[13px] text-mut">
                Violet, coral and teal, from the site colors.
              </TabsContent>
              <TabsContent value="random" className="text-[13px] text-mut">
                The package picks a random color for every bubble.
              </TabsContent>
              <TabsContent value="custom">
                <ul role="list" className="flex flex-wrap items-center gap-2">
                  {custom.map((hex, i) => (
                    <li key={i} className="flex items-center gap-1 rounded-lg border border-line bg-card py-1 pr-1 pl-1.5">
                      <input
                        type="color"
                        value={hex}
                        aria-label={`Color ${i + 1}`}
                        onChange={(e) => {
                          const v = e.target.value;
                          editCustom((cs) => cs.map((c, j) => (j === i ? v : c)));
                        }}
                        className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                      <IconButton
                        label={`Remove color ${i + 1}`}
                        onClick={() => editCustom((cs) => cs.filter((_, j) => j !== i))}
                      >
                        <XIcon className="size-3.5" />
                      </IconButton>
                    </li>
                  ))}
                  {custom.length < MAX_COLORS && (
                    <li>
                      <IconButton
                        label="Add a color"
                        className="size-9 rounded-lg border border-dashed border-line"
                        onClick={() => editCustom((cs) => [...cs, TEAL])}
                      >
                        <PlusIcon className="size-4" />
                      </IconButton>
                    </li>
                  )}
                </ul>
                {custom.length === 0 && <p className="mt-2 text-[13px] text-mut">No colors, so they will be random.</p>}
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <button type="button" className={smallBtn} onClick={reset}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, value, children }: { id: string; label: string; value: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <span id={id} className="text-sm font-medium">
          {label}
        </span>
        <output aria-hidden="true" className="font-mono text-sm text-mut tabular-nums">
          {value}
        </output>
      </div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

/** Icon-only button with a tooltip. The aria-label stays the accessible name. */
function IconButton({
  label,
  className = "size-6 rounded-md",
  onClick,
  children,
}: {
  label: string;
  className?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className={`grid cursor-pointer place-items-center text-mut transition-colors hover:text-fg ${className}`}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** Cheap stand-in when animation is off: a few blurred circles that never move. */
function StillBubbles({ settings }: { settings: BubbleSettings }) {
  const { colors, quantity, blur, minSize, maxSize } = settings;
  const fallback = ["var(--v)", "var(--c)", TEAL];
  const n = Math.min(quantity, 12);
  return (
    <div className="absolute inset-0" style={{ filter: `blur(${blur}px)` }}>
      {Array.from({ length: n }, (_, i) => {
        // Fixed spots, so the still version is the same every time.
        const x = (i * 37 + 11) % 100;
        const y = (i * 53 + 23) % 100;
        const t = n > 1 ? i / (n - 1) : 0.5;
        const size = minSize + (maxSize - minSize) * t;
        const c = colors.length ? colors[i % colors.length] : null;
        return (
          <i
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: `${size}vw`,
              height: `${size}vw`,
              translate: "-50% -50%",
              background: c ? `rgb(${c.r} ${c.g} ${c.b} / ${c.a})` : fallback[i % fallback.length],
              opacity: c ? 1 : 0.5,
            }}
          />
        );
      })}
    </div>
  );
}
