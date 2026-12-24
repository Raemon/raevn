'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { KeepsakePhoto } from './keepsakeTypes';
import styles from './keepsake.module.css';

type PhotoViewerValue = {
  photos: Record<string, KeepsakePhoto>;
  srcFor: (id: string, size: 'small' | 'full') => string;
  open: (id: string) => void;
};

const PhotoViewerContext = createContext<PhotoViewerValue | null>(null);

export const usePhotoViewer = () => {
  const value = useContext(PhotoViewerContext);
  if (!value) throw new Error('usePhotoViewer needs a PhotoViewer above it');
  return value;
};

const photoOrderOnPage = () => {
  const visible = [...document.querySelectorAll<HTMLElement>('[data-photo]')].filter((el) => el.offsetParent);
  return [...new Set(visible.map((el) => el.dataset.photo as string))];
};

type PhotoViewerProps = { urlKey: string; photos: Record<string, KeepsakePhoto>; children: ReactNode };

const PhotoViewer = ({ urlKey, photos, children }: PhotoViewerProps) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);

  const srcFor = useCallback(
    (id: string, size: 'small' | 'full') => `/keepsake/${urlKey}/photo/${id}-${size}.webp`,
    [urlKey],
  );
  const open = useCallback((id: string) => {
    setOrder(photoOrderOnPage());
    setOpenId(id);
  }, []);
  const value = useMemo(() => ({ photos, srcFor, open }), [photos, srcFor, open]);

  const step = useCallback(
    (by: number) => setOpenId((id) => id && order[(order.indexOf(id) + by + order.length) % order.length]),
    [order],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openId && !dialog.open) dialog.showModal();
    if (!openId && dialog.open) dialog.close();
  }, [openId]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const moved = swipeStart.current === null ? 0 : event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
  };

  return (
    <PhotoViewerContext.Provider value={value}>
      {children}
      <dialog
        ref={dialogRef}
        className={styles.viewer}
        aria-label="Photo"
        onClose={() => setOpenId(null)}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => (swipeStart.current = event.clientX)}
        onPointerUp={onPointerUp}
        onClick={(event) => event.target === event.currentTarget && setOpenId(null)}
      >
        {openId && (
          <>
            <img key={openId} src={srcFor(openId, 'full')} alt={photos[openId].alt} draggable={false} />
            <button type="button" className={styles.viewerPrevious} onClick={() => step(-1)} aria-label="Previous photo">
              ‹
            </button>
            <button type="button" className={styles.viewerNext} onClick={() => step(1)} aria-label="Next photo">
              ›
            </button>
            <button type="button" className={styles.viewerClose} onClick={() => setOpenId(null)} aria-label="Close">
              ×
            </button>
          </>
        )}
      </dialog>
    </PhotoViewerContext.Provider>
  );
};

export default PhotoViewer;
