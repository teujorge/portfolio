export type Boid = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export type Weights = {
  alignment: number;
  cohesion: number;
  separation: number;
};

/** px per second */
const MAX_SPEED = 200;
/** Steering per frame at 60fps, in px per second. */
const MAX_FORCE = 5;
const ALIGN_R = 40;
const COHESION_R = 50;
const SEPARATION_R = 30;

export function spawn(count: number, w: number, h: number): Boid[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: Math.random() * 200 - 100,
    vy: Math.random() * 200 - 100,
  }));
}

/** About one boid per 2500 square px, within sane limits. */
export function flockSize(w: number, h: number): number {
  return Math.round(Math.max(60, Math.min(220, (w * h) / 2500)));
}

/** Turns a desired direction into a steering force, the classic Reynolds way. */
function steer(dx: number, dy: number, b: Boid, out: [number, number]) {
  const m = Math.hypot(dx, dy);
  if (m === 0) {
    out[0] = 0;
    out[1] = 0;
    return;
  }
  let sx = (dx / m) * MAX_SPEED - b.vx;
  let sy = (dy / m) * MAX_SPEED - b.vy;
  const sm = Math.hypot(sx, sy);
  if (sm > MAX_FORCE) {
    sx = (sx / sm) * MAX_FORCE;
    sy = (sy / sm) * MAX_FORCE;
  }
  out[0] = sx;
  out[1] = sy;
}

const tmp: [number, number] = [0, 0];

/** Advances the flock by dt seconds inside a w by h box that wraps at the edges. */
export function step(flock: Boid[], weights: Weights, w: number, h: number, dt: number) {
  const n = flock.length;
  const ax = new Float32Array(n);
  const ay = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const b = flock[i];
    let alX = 0;
    let alY = 0;
    let alN = 0;
    let coX = 0;
    let coY = 0;
    let coN = 0;
    let seX = 0;
    let seY = 0;
    let seN = 0;

    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const o = flock[j];
      const dx = b.x - o.x;
      const dy = b.y - o.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= COHESION_R * COHESION_R) continue;
      coX += o.x;
      coY += o.y;
      coN++;
      if (d2 < ALIGN_R * ALIGN_R) {
        alX += o.vx;
        alY += o.vy;
        alN++;
      }
      if (d2 < SEPARATION_R * SEPARATION_R && d2 > 0) {
        seX += dx / d2;
        seY += dy / d2;
        seN++;
      }
    }

    if (alN > 0) {
      steer(alX / alN, alY / alN, b, tmp);
      ax[i] += tmp[0] * weights.alignment;
      ay[i] += tmp[1] * weights.alignment;
    }
    if (coN > 0) {
      steer(coX / coN - b.x, coY / coN - b.y, b, tmp);
      ax[i] += tmp[0] * weights.cohesion;
      ay[i] += tmp[1] * weights.cohesion;
    }
    if (seN > 0) {
      steer(seX / seN, seY / seN, b, tmp);
      ax[i] += tmp[0] * weights.separation;
      ay[i] += tmp[1] * weights.separation;
    }
  }

  // Forces were tuned per frame at 60fps, so scale them to the real frame time.
  const k = dt * 60;
  for (let i = 0; i < n; i++) {
    const b = flock[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vx += ax[i] * k;
    b.vy += ay[i] * k;
    const s = Math.hypot(b.vx, b.vy);
    if (s > MAX_SPEED) {
      b.vx = (b.vx / s) * MAX_SPEED;
      b.vy = (b.vy / s) * MAX_SPEED;
    }
    if (b.x > w) b.x -= w;
    else if (b.x < 0) b.x += w;
    if (b.y > h) b.y -= h;
    else if (b.y < 0) b.y += h;
  }
}
