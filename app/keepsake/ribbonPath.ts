export type Point = { x: number; y: number };

// Builds an SVG path while remembering where it goes, so stars can be printed
// along the ribbon without asking the browser to measure it.
export class RibbonPath {
  d = '';
  private points: Point[] = [];

  constructor(start: Point) {
    this.d = `M${start.x} ${start.y}`;
    this.points.push(start);
  }

  private get end() {
    return this.points[this.points.length - 1];
  }

  // Falls straight down to (x, y), swaying a little the way cloth does.
  hang(x: number, y: number, sway: number) {
    const top = this.end.y;
    const folds = Math.max(1, Math.round((y - top) / 260));
    const drop = (y - top) / folds;
    for (let i = 0; i < folds; i++) {
      const from = top + drop * i;
      const lean = i % 2 ? -sway : sway;
      this.curve(x + lean, from + drop * 0.35, x + lean, from + drop * 0.65, x, from + drop);
    }
    return this;
  }

  curve(ax: number, ay: number, bx: number, by: number, x: number, y: number) {
    const { x: sx, y: sy } = this.end;
    this.d += `C${ax} ${ay} ${bx} ${by} ${x} ${y}`;
    for (let i = 1; i <= 24; i++) {
      const t = i / 24;
      const u = 1 - t;
      const mix = (a: number, b: number, c: number, e: number) =>
        u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e;
      this.points.push({ x: mix(sx, ax, bx, x), y: mix(sy, ay, by, y) });
    }
    return this;
  }

  pointsEvery(spacing: number): (Point & { angle: number })[] {
    const placed: (Point & { angle: number })[] = [];
    let untilNext = spacing / 2;
    for (let i = 1; i < this.points.length; i++) {
      const a = this.points[i - 1];
      const b = this.points[i];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      while (untilNext <= length) {
        const t = untilNext / length;
        placed.push({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          angle: Math.atan2(b.y - a.y, b.x - a.x),
        });
        untilNext += spacing;
      }
      untilNext -= length;
    }
    return placed;
  }
}

export type Over = { x: number; y: number; r: number };

// Half of a Hercules knot: one ribbon comes in from `side`, loops round the
// other ribbon's two strands, and goes back out the way it came.
export const loopThroughKnot = (path: RibbonPath, center: Point, side: -1 | 1, scale: number) => {
  const at = (x: number, y: number): [number, number] => [center.x + side * x * scale, center.y + y * scale];
  return path
    .curve(...at(20, -9), ...at(8, -34), ...at(-30, -34))
    .curve(...at(-63, -34), ...at(-63, 34), ...at(-30, 34))
    .curve(...at(8, 34), ...at(20, 9), ...at(46, 9));
};

export const knotEntry = (center: Point, side: -1 | 1, scale: number): Point => ({
  x: center.x + side * 46 * scale,
  y: center.y - 9 * scale,
});

export const knotOvers = (center: Point, scale: number): Over[] => [
  { x: center.x - 52 * scale, y: center.y, r: 21 * scale },
  { x: center.x + 52 * scale, y: center.y, r: 21 * scale },
];
