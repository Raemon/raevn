'use client';

import { useEffect, useRef, useState } from 'react';
import { cormorant, playfair } from '../handfasting-simple/save-the-date/handfastingInvitationTypography';
import { contentsOf, type ContentsEntry } from './keepsakeContents';
import type { Ceremony } from './keepsakeTypes';
import styles from './keepsake.module.css';

const anchorsIn = (entries: ContentsEntry[]): string[] =>
  entries.flatMap(({ anchor, passages }) => [anchor, ...anchorsIn(passages ?? [])]);

const anchorBeingRead = (anchors: string[]) => {
  const line = window.innerHeight * 0.45;
  return anchors
    .filter((anchor) => (document.getElementById(anchor)?.getBoundingClientRect().top ?? Infinity) <= line)
    .at(-1);
};

const SPEAKER_NAME = { ray: 'Ray', elizabeth: 'Elizabeth' };

// A ribbon bookmark that opens the contents page. On a phone it draws up out
// of the way while reading on, and comes back down on scrolling up.
const Contents = ({ ceremonies }: { ceremonies: Ceremony[] }) => {
  const [open, setOpen] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [current, setCurrent] = useState<string>();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const currentRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const moved = window.scrollY - last;
      if (Math.abs(moved) < 12) return;
      setTucked(moved > 0 && window.scrollY > window.innerHeight * 0.5);
      last = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      currentRef.current?.scrollIntoView({ block: 'center' });
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const openContents = () => {
    setCurrent(anchorBeingRead(ceremonies.flatMap((ceremony) => [ceremony.id, ...anchorsIn(contentsOf(ceremony))])));
    setOpen(true);
  };

  const link = ({ anchor, label, speaker }: ContentsEntry) => {
    const isCurrent = anchor === current;
    return (
      <a
        ref={isCurrent ? currentRef : undefined}
        href={`#${anchor}`}
        aria-current={isCurrent ? 'location' : undefined}
        onClick={() => setOpen(false)}
      >
        {label}
        {speaker && <span className={speaker === 'ray' ? styles.byRay : styles.byElizabeth}>{SPEAKER_NAME[speaker]}</span>}
      </a>
    );
  };

  return (
    <>
      <button
        type="button"
        className={tucked ? styles.bookmarkTucked : styles.bookmark}
        onClick={openContents}
        aria-label="Contents"
      >
        <img src="/keepsake/ribbon/bookmark.webp" alt="" width={300} height={920} />
      </button>
      <dialog
        ref={dialogRef}
        className={`${cormorant.className} ${styles.contents}`}
        aria-label="Contents"
        onClose={() => setOpen(false)}
      >
        <button type="button" className={styles.contentsClose} onClick={() => setOpen(false)}>
          Close
        </button>
        <div className={styles.contentsPages}>
          {ceremonies.map((ceremony) => (
            <nav key={ceremony.id} aria-label={ceremony.date}>
              <h2 className={playfair.className}>{link({ anchor: ceremony.id, label: ceremony.date })}</h2>
              <ul>
                {contentsOf(ceremony).map((entry) => (
                  <li key={entry.anchor}>
                    {link(entry)}
                    {entry.passages && (
                      <ul>
                        {entry.passages.map((passage) => (
                          <li key={passage.anchor}>{link(passage)}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </dialog>
    </>
  );
};

export default Contents;
