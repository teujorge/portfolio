export type Point = { x: number; y: number };
export type Direction = "up" | "down" | "left" | "right";
export type Status = "ready" | "playing" | "paused" | "over";

export const BOARD = 20;
/** ms per move */
export const TICK = 140;

const DELTA: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Direction, Direction> = { up: "down", down: "up", left: "right", right: "left" };

export type Game = {
  snake: Point[];
  food: Point;
  dir: Direction;
  /** Turns waiting for the next ticks, so quick key presses are not lost. */
  queue: Direction[];
  score: number;
};

function spawnFood(snake: Point[]): Point {
  const free: Point[] = [];
  for (let y = 0; y < BOARD; y++) {
    for (let x = 0; x < BOARD; x++) {
      if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
}

export function newGame(): Game {
  const snake = [
    { x: 6, y: 10 },
    { x: 5, y: 10 },
    { x: 4, y: 10 },
  ];
  return { snake, food: { x: 14, y: 10 }, dir: "right", queue: [], score: 0 };
}

/** Queues a turn. Ignores reversing into yourself and repeats. */
export function turn(game: Game, dir: Direction) {
  const last = game.queue[game.queue.length - 1] ?? game.dir;
  if (dir === last || dir === OPPOSITE[last] || game.queue.length >= 2) return;
  game.queue.push(dir);
}

/** Moves the snake one cell. Returns false when it crashed. */
export function tick(game: Game): boolean {
  const next = game.queue.shift();
  if (next) game.dir = next;
  const d = DELTA[game.dir];
  const head = { x: game.snake[0].x + d.x, y: game.snake[0].y + d.y };
  const eats = head.x === game.food.x && head.y === game.food.y;
  // The tail moves out of the way this tick unless the snake grows.
  const body = eats ? game.snake : game.snake.slice(0, -1);

  if (
    head.x < 0 ||
    head.y < 0 ||
    head.x >= BOARD ||
    head.y >= BOARD ||
    body.some((s) => s.x === head.x && s.y === head.y)
  ) {
    return false;
  }

  game.snake = [head, ...body];
  if (eats) {
    game.score++;
    game.food = spawnFood(game.snake);
  }
  return true;
}

export const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  W: "up",
  S: "down",
  A: "left",
  D: "right",
};
