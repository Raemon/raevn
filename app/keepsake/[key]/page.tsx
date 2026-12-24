import { notFound } from 'next/navigation';
import { openKeepsake } from '@/lib/sealedKeepsake';
import { cormorant, playfair } from '../../handfasting-simple/save-the-date/handfastingInvitationTypography';
import CrosswordBoard from '../CrosswordBoard';
import Film from '../Film';
import Hero from '../Hero';
import Photo from '../Photo';
import PhotoMosaic from '../PhotoMosaic';
import PhotoViewer from '../PhotoViewer';
import Speeches from '../Speeches';
import type { Ceremony } from '../keepsakeTypes';
import styles from '../keepsake.module.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ray & Elizabeth',
  description: '',
  robots: { index: false, follow: false, nocache: true, noimageindex: true },
};

const contentsOf = ({ film, crosswordPhotos }: Ceremony) =>
  [
    film && { anchor: 'film', label: 'The film' },
    { anchor: 'photos', label: 'Photos' },
    { anchor: 'words', label: 'What we said' },
    crosswordPhotos && { anchor: 'crossword', label: 'The crossword' },
  ].filter((entry) => !!entry);

const CeremonySection = ({ ceremony }: { ceremony: Ceremony }) => {
  const { id, date, lede, film, mosaic, speechPhoto, speeches, crosswordPhotos } = ceremony;
  return (
    <article id={id} className={styles.ceremony}>
      <div className={styles.opening}>
        <h2 className={playfair.className}>{date}</h2>
        <p>{lede}</p>
        <nav aria-label={date}>
          {contentsOf(ceremony).map(({ anchor, label }) => (
            <a key={anchor} href={`#${id}-${anchor}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>

      {film && (
        <section id={`${id}-film`} className={styles.filmSection}>
          <Film url={film.url} cover={film.cover} />
        </section>
      )}

      <section id={`${id}-photos`} aria-label={`Photos, ${date}`}>
        <PhotoMosaic rows={mosaic} />
      </section>

      <section id={`${id}-words`} className={styles.words}>
        <h3 className={playfair.className}>What we said</h3>
        <div className={styles.speechPhoto}>
          <Photo id={speechPhoto} sizes="(max-width: 1100px) 100vw, 1100px" />
        </div>
        <Speeches parts={speeches} tiedAfter={0} />
      </section>

      {crosswordPhotos && (
        <section id={`${id}-crossword`} className={styles.crosswordSection}>
          <h3 className={playfair.className}>The crossword</h3>
          <p>
            Each guest was handed one clue on a card. Someone else in the room knew the answer, and had to be found.
          </p>
          <div className={styles.crosswordPhotos}>
            {crosswordPhotos.map((photo) => (
              <Photo key={photo} id={photo} sizes="(max-width: 700px) 100vw, 540px" />
            ))}
          </div>
          <CrosswordBoard />
        </section>
      )}
    </article>
  );
};

export default async function KeepsakePage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const keepsake = await openKeepsake(key);
  if (!keepsake) notFound();
  const { photos, ceremonies, closingPhoto } = keepsake;

  return (
    <PhotoViewer urlKey={key} photos={photos}>
      <main className={`${cormorant.className} ${styles.page}`}>
        <Hero ceremonies={ceremonies} />
        {ceremonies.map((ceremony) => (
          <CeremonySection key={ceremony.id} ceremony={ceremony} />
        ))}
        <footer className={styles.closing}>
          <Photo id={closingPhoto} sizes="100vw" />
          <p className={playfair.className}>Ten years and ten days, until November 3, 2036.</p>
        </footer>
      </main>
    </PhotoViewer>
  );
}
