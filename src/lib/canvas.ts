"use client";

import { useSyncExternalStore } from "react";

export type Surface = {
  ctx: CanvasRenderingContext2D;
  /** CSS pixel size. Draw in these units; the device pixel ratio is already applied. */
  w: number;
  h: number;
};

type LoopOptions = {
  /** Called on every animation frame while the canvas is on screen and the tab is visible. */
  frame?: (surface: Surface, now: number) => void;
  /** Draws a single frame. Used after resize, theme change or input when not animating. */
  paint: (surface: Surface) => void;
  /** Called after the canvas backing store was resized. */
  resize?: (surface: Surface) => void;
  /** When false, nothing animates and paint() runs only when needed. */
  animate: boolean;
};

export type CanvasLoop = {
  /** Repaint now if not animating (animating loops repaint on their own). */
  invalidate: () => void;
  surface: () => Surface | null;
  destroy: () => void;
};

const MAX_DPR = 2;

/**
 * Sizes a canvas to its CSS box at the device pixel ratio and runs a rAF loop
 * only while the canvas is on screen and the document is visible.
 */
export function createCanvasLoop(canvas: HTMLCanvasElement, opts: LoopOptions): CanvasLoop {
  const ctx = canvas.getContext("2d");
  let surface: Surface | null = null;
  let raf = 0;
  let onScreen = false;
  let destroyed = false;

  const fit = () => {
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const bw = Math.round(rect.width * dpr);
    const bh = Math.round(rect.height * dpr);
    if (surface && canvas.width === bw && canvas.height === bh) {
      surface.w = rect.width;
      surface.h = rect.height;
      return;
    }
    canvas.width = bw;
    canvas.height = bh;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    surface = { ctx, w: rect.width, h: rect.height };
    opts.resize?.(surface);
    if (!running()) opts.paint(surface);
  };

  const shouldRun = () => opts.animate && onScreen && !document.hidden && !destroyed;
  const running = () => raf !== 0;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (!surface) fit();
    if (surface) opts.frame?.(surface, now);
  };

  const sync = () => {
    if (shouldRun()) {
      if (!running()) raf = requestAnimationFrame(tick);
    } else if (running()) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const ro = new ResizeObserver(() => fit());
  ro.observe(canvas);

  const io = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1]?.isIntersecting ?? false;
    sync();
  });
  io.observe(canvas);

  // Zoom changes the pixel ratio without always resizing the CSS box.
  const onWindowResize = () => fit();
  window.addEventListener("resize", onWindowResize);
  document.addEventListener("visibilitychange", sync);

  fit();

  return {
    invalidate() {
      if (!surface) fit();
      if (surface && !running()) opts.paint(surface);
    },
    surface: () => surface,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("resize", onWindowResize);
      document.removeEventListener("visibilitychange", sync);
    },
  };
}

/** Reads a CSS custom property from the root element. */
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Calls back when the html theme attribute changes. Returns an unsubscribe function. */
export function onThemeChange(cb: () => void): () => void {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => mo.disconnect();
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True when the visitor asked for reduced motion. False during server render. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}
