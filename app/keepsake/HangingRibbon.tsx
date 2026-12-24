import type { Speaker } from './keepsakeTypes';
import styles from './keepsake.module.css';

// Two star-print velvet ribbons hanging together, after the ones that tied the
// first handfasting. They were modelled and rendered as short pieces that all
// begin and end the same way, so any run of them joins into one length.
// Every measurement here is in ribbon widths.

const COLOR: Record<Speaker, 'red' | 'blue'> = { ray: 'red', elizabeth: 'blue' };
const OTHER: Record<Speaker, Speaker> = { ray: 'elizabeth', elizabeth: 'ray' };

const PIECE_WIDTH = 2.6;
const KNOT_WIDTH = 3.8;
const KNOT_LENGTH = 12.8;
const CROSSING_LENGTH = 5;
const OVERLAP = 0.04;
const SHORTEST_FILL = 1.6;

type Piece = { image: string; top: number; length: number; drawnLength: number; width: number };

const piece = (image: string, top: number, length: number, drawnLength: number): Piece => ({
  image,
  top,
  length,
  drawnLength,
  width: PIECE_WIDTH,
});

const hang = (from: number, to: number, front: Speaker): Piece[] => {
  const lengths: number[] = [];
  let left = Math.max(1, Math.round((to - from) / 2.5)) * 2.5;
  const stretch = (to - from) / left;
  for (const length of [10, 5, 2.5]) {
    for (; left >= length; left -= length) lengths.push(length);
  }
  let top = from;
  return lengths.map((length, i) => {
    const name = length === 10 ? (i % 2 ? 'long-b' : 'long-a') : length === 5 ? 'short' : 'mini';
    const placed = piece(`${name}-${COLOR[front]}`, top, length * stretch, length);
    top += length * stretch;
    return placed;
  });
};

const arrange = (length: number, crossings: number[], first: Speaker): Piece[] => {
  const pieces: Piece[] = [];
  let front = first;
  let reached = 0;
  for (const crossing of crossings) {
    let top = crossing - CROSSING_LENGTH / 2;
    if (top - reached < SHORTEST_FILL) top = reached;
    else pieces.push(...hang(reached, top, front));
    const bottom = crossing + CROSSING_LENGTH / 2;
    pieces.push(piece(`crossing-${COLOR[front]}`, top, bottom - top, CROSSING_LENGTH));
    reached = bottom;
    front = OTHER[front];
  }
  let knotTop = length - KNOT_LENGTH;
  if (knotTop - reached < SHORTEST_FILL) knotTop = reached;
  else pieces.push(...hang(reached, knotTop, front));
  pieces.push({ ...piece(`knot-${COLOR[front]}`, knotTop, KNOT_LENGTH, KNOT_LENGTH), width: KNOT_WIDTH });
  return pieces;
};

type HangingRibbonProps = {
  first: Speaker;
  height: number;
  crossings: number[];
  ribbonWidth: number;
};

const HangingRibbon = ({ first, height, crossings, ribbonWidth }: HangingRibbonProps) => {
  const pieces = arrange(height / ribbonWidth, crossings.map((y) => y / ribbonWidth), first);
  return (
    <div className={styles.hangingRibbon} aria-hidden>
      {pieces.map(({ image, top, length, drawnLength, width }) => {
        const spill = (OVERLAP * length) / drawnLength;
        return (
          <img
            key={`${image}-${top}`}
            src={`/keepsake/ribbon/${image}.webp`}
            alt=""
            decoding="async"
            style={{
              left: ((PIECE_WIDTH - width) / 2) * ribbonWidth,
              top: (top - spill) * ribbonWidth,
              width: width * ribbonWidth,
              height: (length + spill * 2) * ribbonWidth,
            }}
          />
        );
      })}
    </div>
  );
};

export default HangingRibbon;
