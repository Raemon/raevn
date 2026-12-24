'use client';

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Photo from './Photo';
import StarRibbons from './StarRibbons';
import { RibbonPath, knotEntry, knotOvers, loopThroughKnot, type Over } from './ribbonPath';
import type { SpeechBlock, SpeechPart, SpeechTurn, Speaker } from './keepsakeTypes';
import styles from './keepsake.module.css';

const NAMES: Record<Speaker, string> = { ray: 'Ray', elizabeth: 'Elizabeth' };

const SWAY = 5;

type Measured = { width: number; height: number; crossings: number[] };

const drawBraid = ({ width, height, crossings }: Measured, first: Speaker, tied: boolean) => {
  const narrow = width < 620;
  const ribbonWidth = narrow ? 9 : 14;
  const inset = narrow ? 8 : 22;
  const reach = narrow ? 56 : 82;
  const knotScale = narrow ? 0.72 : 1.1;
  const knotDrop = 150 * knotScale;
  const sideX = { left: inset, right: width - inset };
  const other = { left: 'right', right: 'left' } as const;

  const draw = (startsAt: 'left' | 'right') => {
    let side: 'left' | 'right' = startsAt;
    const path = new RibbonPath({ x: sideX[side], y: 0 });
    for (const y of crossings) {
      const from = sideX[side];
      const to = sideX[other[side]];
      path.hang(from, y - reach, SWAY).curve(from, y - reach * 0.4, to, y + reach * 0.4, to, y + reach);
      side = other[side];
    }
    const x = sideX[side];
    path.hang(x, tied ? height - knotDrop * 1.45 : height, SWAY);
    if (tied) {
      const center = { x: width / 2, y: height - knotDrop * 0.62 };
      const sign = side === 'left' ? -1 : 1;
      const entry = knotEntry(center, sign, knotScale);
      const tail = Math.min(width * 0.3, 210);
      path.curve(x, height - knotDrop * 0.75, entry.x + sign * 90 * knotScale, entry.y, entry.x, entry.y);
      loopThroughKnot(path, center, sign, knotScale);
      path.curve(
        center.x + sign * 90 * knotScale, center.y + 9 * knotScale,
        center.x + sign * tail * 0.7, center.y + 20 * knotScale,
        center.x + sign * tail, height - 6,
      );
    }
    return path;
  };

  const rayStartsLeft = first === 'ray';
  const redOver: Over[] = crossings
    .filter((_, i) => i % 2 === 0)
    .map((y) => ({ x: width / 2, y, r: width * 0.15 }));
  if (tied) redOver.push(...knotOvers({ x: width / 2, y: height - knotDrop * 0.62 }, knotScale));

  return {
    red: draw(rayStartsLeft ? 'left' : 'right'),
    blue: draw(rayStartsLeft ? 'right' : 'left'),
    redOver,
    ribbonWidth,
  };
};

const withEmphasis = (text: string): ReactNode[] =>
  text.split(/\*([^*]+)\*/).map((piece, i) => (i % 2 ? <em key={i}>{piece}</em> : piece));

const Block = ({ block }: { block: SpeechBlock }) => {
  if ('text' in block) return <p>{withEmphasis(block.text)}</p>;
  if ('pause' in block) return <div className={styles.pause} role="separator" />;
  return (
    <div className={styles.speechPhotos}>
      {block.photos.map((id) => (
        <Photo key={id} id={id} sizes="(max-width: 700px) 80vw, 560px" />
      ))}
    </div>
  );
};

const Turn = ({ turn }: { turn: SpeechTurn }) => (
  <section data-turn className={styles.turn}>
    <h4 className={turn.speaker === 'ray' ? styles.rayName : styles.elizabethName}>{NAMES[turn.speaker]}</h4>
    {turn.blocks.map((block, i) => (
      <Block key={i} block={block} />
    ))}
  </section>
);

// The ribbons run down either side of the words. Whoever is speaking has theirs
// on the left, so every change of speaker is a crossing, and the conversation
// itself makes the braid.
const Braid = ({ part, tied }: { part: SpeechPart; tied: boolean }) => {
  const braidRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);

  useLayoutEffect(() => {
    const braid = braidRef.current;
    if (!braid) return;
    const measure = () => {
      const turns = [...braid.querySelectorAll<HTMLElement>('[data-turn]')];
      const crossings = turns
        .slice(1)
        .map((turn, i) => (turns[i].offsetTop + turns[i].offsetHeight + turn.offsetTop) / 2);
      setMeasured({ width: braid.clientWidth, height: braid.clientHeight, crossings });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(braid);
    return () => observer.disconnect();
  }, []);

  const first = part.turns[0].speaker;
  const ribbons = useMemo(() => measured && drawBraid(measured, first, tied), [measured, first, tied]);

  return (
    <div ref={braidRef} className={tied ? styles.braidTied : styles.braid}>
      {measured && ribbons && (
        <svg className={styles.ribbons} width={measured.width} height={measured.height} aria-hidden>
          <StarRibbons red={ribbons.red} blue={ribbons.blue} redOver={ribbons.redOver} width={ribbons.ribbonWidth} />
        </svg>
      )}
      {part.turns.map((turn, i) => (
        <Turn key={i} turn={turn} />
      ))}
    </div>
  );
};

const Speeches = ({ parts, tiedAfter }: { parts: SpeechPart[]; tiedAfter: number }) => (
  <>
    {parts.map((part, i) => (
      <div key={i}>
        <Braid part={part} tied={i === tiedAfter} />
        {part.knot && (
          <div className={styles.promise}>
            <p>{part.knot.lead}</p>
            <blockquote>{part.knot.promise}</blockquote>
          </div>
        )}
      </div>
    ))}
  </>
);

export default Speeches;
