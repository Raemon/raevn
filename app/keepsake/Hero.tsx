'use client';

import { useEffect, useRef, useState } from 'react';
import { playfair, cormorant } from '../handfasting-simple/save-the-date/handfastingInvitationTypography';
import StarRibbons from './StarRibbons';
import { usePhotoViewer } from './PhotoViewer';
import { RibbonPath, knotEntry, knotOvers, loopThroughKnot } from './ribbonPath';
import type { Ceremony } from './keepsakeTypes';
import styles from './keepsake.module.css';

const RIBBON_HEIGHT = 220;

const tieAcross = (width: number) => {
  const scale = width < 620 ? 0.95 : 1.5;
  const center = { x: width / 2, y: RIBBON_HEIGHT / 2 };
  const draw = (side: -1 | 1) => {
    const edge = side === -1 ? -20 : width + 20;
    const entry = knotEntry(center, side, scale);
    const slack = (edge - entry.x) * 0.5;
    const path = new RibbonPath({ x: edge, y: center.y - 58 * scale });
    path.curve(edge - slack * 0.8, center.y - (side === -1 ? 50 : 4) * scale, entry.x + slack * 0.7, entry.y, entry.x, entry.y);
    loopThroughKnot(path, center, side, scale);
    path.curve(
      entry.x + slack * 0.7, center.y + 9 * scale,
      edge - slack * 0.8, center.y + (side === -1 ? 66 : 30) * scale,
      edge, center.y + (side === -1 ? 30 : 58) * scale,
    );
    return path;
  };
  return { red: draw(-1), blue: draw(1), redOver: knotOvers(center, scale), ribbonWidth: 13 * scale };
};

const Hero = ({ ceremonies }: { ceremonies: Ceremony[] }) => {
  const { photos, srcFor } = usePhotoViewer();
  const heroRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new ResizeObserver(() => setWidth(hero.clientWidth));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const ribbons = width ? tieAcross(width) : null;

  return (
    <header ref={heroRef} className={styles.hero}>
      {ceremonies.map(({ id, hero, date, place }) => (
        <a key={id} href={`#${id}`} className={styles.heroHalf}>
          <img
            src={srcFor(hero, 'full')}
            width={photos[hero].width}
            height={photos[hero].height}
            alt={photos[hero].alt}
            fetchPriority="high"
          />
          <span className={`${cormorant.className} ${styles.heroDate}`}>
            {date}
            <span>{place}</span>
          </span>
        </a>
      ))}
      {ribbons && (
        <svg className={styles.heroRibbons} viewBox={`0 0 ${width} ${RIBBON_HEIGHT}`} height={RIBBON_HEIGHT} aria-hidden>
          <StarRibbons red={ribbons.red} blue={ribbons.blue} redOver={ribbons.redOver} width={ribbons.ribbonWidth} />
        </svg>
      )}
      <h1 className={`${playfair.className} ${styles.heroTitle}`}>Ray &amp; Elizabeth</h1>
    </header>
  );
};

export default Hero;
