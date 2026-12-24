'use client';

import { usePhotoViewer } from './PhotoViewer';
import styles from './keepsake.module.css';

type PhotoProps = { id: string; sizes: string; eager?: boolean; className?: string };

const Photo = ({ id, sizes, eager = false, className = '' }: PhotoProps) => {
  const { photos, srcFor, open } = usePhotoViewer();
  const photo = photos[id];
  return (
    <button
      type="button"
      data-photo={id}
      onClick={() => open(id)}
      aria-label={`Enlarge: ${photo.alt}`}
      className={`${styles.photo} ${className}`}
    >
      <img
        src={srcFor(id, 'small')}
        srcSet={`${srcFor(id, 'small')} ${photo.smallWidth}w, ${srcFor(id, 'full')} ${photo.width}w`}
        sizes={sizes}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </button>
  );
};

export default Photo;
