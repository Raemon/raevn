'use client';

import { usePhotoViewer } from './PhotoViewer';
import styles from './keepsake.module.css';

const embedFor = (url: string): string | null => {
  const youtube = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}?rel=0`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+)|.*[?&]h=(\w+))?/);
  if (vimeo) {
    const hash = vimeo[2] ?? vimeo[3];
    return `https://player.vimeo.com/video/${vimeo[1]}${hash ? `?h=${hash}` : ''}`;
  }
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  return null;
};

const directVideo = (url: string) => {
  if (!/dropbox\.com/.test(url)) return url;
  const link = new URL(url);
  link.searchParams.delete('dl');
  link.searchParams.set('raw', '1');
  return link.toString();
};

const Film = ({ url, cover }: { url: string; cover: string }) => {
  const { srcFor } = usePhotoViewer();
  const embed = embedFor(url);
  return (
    <div className={styles.film}>
      {embed ? (
        <iframe src={embed} title="Film of the ceremony" allow="fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
      ) : (
        <video src={directVideo(url)} poster={srcFor(cover, 'full')} controls playsInline preload="none" />
      )}
    </div>
  );
};

export default Film;
