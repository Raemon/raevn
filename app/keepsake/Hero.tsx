'use client';

import { playfair, cormorant } from '../handfasting-simple/save-the-date/handfastingInvitationTypography';
import { usePhotoViewer } from './PhotoViewer';
import type { Ceremony } from './keepsakeTypes';
import styles from './keepsake.module.css';

const Hero = ({ ceremonies }: { ceremonies: Ceremony[] }) => {
  const { photos, srcFor } = usePhotoViewer();
  return (
    <header className={styles.hero}>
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
      <img
        className={styles.heroKnot}
        src="/keepsake/ribbon/tied.webp"
        srcSet="/keepsake/ribbon/tied-small.webp 2484w, /keepsake/ribbon/tied.webp 4968w"
        sizes="(max-width: 700px) 1750px, max(1840px, 198vw)"
        alt="Two velvet ribbons printed with gold stars, one red and one blue, tied together"
        fetchPriority="high"
      />
      <h1 className={`${playfair.className} ${styles.heroTitle}`}>Ray &amp; Elizabeth</h1>
    </header>
  );
};

export default Hero;
