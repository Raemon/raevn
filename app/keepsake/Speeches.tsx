'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import HangingRibbon from './HangingRibbon';
import Photo from './Photo';
import { promiseAnchor, turnAnchor } from './keepsakeContents';
import type { Ceremony, SpeechBlock, SpeechPart, SpeechTurn, Speaker } from './keepsakeTypes';
import styles from './keepsake.module.css';

const NAMES: Record<Speaker, string> = { ray: 'Ray', elizabeth: 'Elizabeth' };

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

const Turn = ({ turn, anchor }: { turn: SpeechTurn; anchor: string }) => (
  <section id={anchor} data-turn className={styles.turn}>
    <h4 className={turn.speaker === 'ray' ? styles.rayName : styles.elizabethName}>{NAMES[turn.speaker]}</h4>
    {turn.blocks.map((block, i) => (
      <Block key={i} block={block} />
    ))}
  </section>
);

type Measured = { height: number; crossings: number[]; ribbonWidth: number };

// The ribbons hang beside the words with the speaker's own colour in front,
// and turn over each time the other one starts to talk.
const RibbonBesideWords = ({ first, children }: { first: Speaker; children: ReactNode }) => {
  const wordsRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);

  useLayoutEffect(() => {
    const words = wordsRef.current;
    if (!words) return;
    const measure = () => {
      const turns = [...words.querySelectorAll<HTMLElement>('[data-turn]')];
      setMeasured({
        height: words.clientHeight,
        crossings: turns
          .slice(1)
          .map((turn, i) => (turns[i].offsetTop + turns[i].offsetHeight + turn.offsetTop) / 2),
        ribbonWidth: parseFloat(getComputedStyle(words).getPropertyValue('--ribbon')),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(words);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wordsRef} className={styles.besideRibbon}>
      {measured && <HangingRibbon first={first} {...measured} />}
      {children}
    </div>
  );
};

const Part = ({ part, index, ceremonyId }: { part: SpeechPart; index: number; ceremonyId: string }) => {
  const words = (
    <>
      {part.turns.map((turn, i) => (
        <Turn key={i} turn={turn} anchor={turnAnchor(ceremonyId, index, i)} />
      ))}
      {part.knot && (
        <div id={promiseAnchor(ceremonyId)} className={styles.promise}>
          <p>{part.knot.lead}</p>
          <blockquote>{part.knot.promise}</blockquote>
        </div>
      )}
    </>
  );
  // Only the first part leads up to the tying; afterwards the knot is tied.
  if (index > 0) return <div className={styles.afterRibbon}>{words}</div>;
  return <RibbonBesideWords first={part.turns[0].speaker}>{words}</RibbonBesideWords>;
};

const Speeches = ({ ceremony }: { ceremony: Ceremony }) => (
  <>
    {ceremony.speeches.map((part, i) => (
      <Part key={i} part={part} index={i} ceremonyId={ceremony.id} />
    ))}
  </>
);

export default Speeches;
