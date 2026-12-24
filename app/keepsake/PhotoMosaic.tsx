'use client';

import type { CSSProperties } from 'react';
import Photo from './Photo';
import { usePhotoViewer } from './PhotoViewer';
import type { MosaicRow } from './keepsakeTypes';
import styles from './keepsake.module.css';

const PHONE_ROW_RATIO = 1.45;

// Every tile keeps its photo's own proportions: widths in a row are shared out
// by aspect ratio, so the heights come out level and nothing is cropped.
const PhotoMosaic = ({ rows }: { rows: MosaicRow[] }) => {
  const { photos } = usePhotoViewer();
  const ratioOf = (tile: string | string[]): number =>
    Array.isArray(tile)
      ? 1 / tile.reduce((sum, id) => sum + 1 / ratioOf(id), 0)
      : photos[tile].width / photos[tile].height;
  const rowRatio = (row: MosaicRow) => row.reduce((sum, tile) => sum + ratioOf(tile), 0);

  const phoneRows = rows.flat(2).reduce<string[][]>((packed, id) => {
    const last = packed[packed.length - 1];
    if (last && rowRatio(last) < PHONE_ROW_RATIO) last.push(id);
    else packed.push([id]);
    return packed;
  }, []);

  const renderRow = (row: MosaicRow, index: number) => {
    const total = rowRatio(row);
    return (
      <div key={index} className={styles.mosaicRow} style={{ aspectRatio: total }}>
        {row.map((tile) => {
          const share = ratioOf(tile);
          const sizes = `${Math.ceil((share / total) * 100)}vw`;
          const grow = { '--share': share } as CSSProperties;
          return Array.isArray(tile) ? (
            <div key={tile.join()} className={styles.mosaicColumn} style={grow}>
              {tile.map((id) => (
                <div key={id} className={styles.mosaicTile} style={{ '--share': 1 / ratioOf(id) } as CSSProperties}>
                  <Photo id={id} sizes={sizes} />
                </div>
              ))}
            </div>
          ) : (
            <div key={tile} className={styles.mosaicTile} style={grow}>
              <Photo id={tile} sizes={sizes} />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <div className={styles.mosaicWide}>{rows.map(renderRow)}</div>
      <div className={styles.mosaicPhone}>{phoneRows.map(renderRow)}</div>
    </>
  );
};

export default PhotoMosaic;
