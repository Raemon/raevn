export type PhotoId = string;
export type KeepsakePhoto = { width: number; height: number; smallWidth: number; alt: string };

// A row of the mosaic: photos side by side, with a nested list stacked as a column.
export type MosaicRow = (PhotoId | PhotoId[])[];

export type Speaker = 'ray' | 'elizabeth';
export type SpeechBlock = { text: string } | { photos: PhotoId[] } | { pause: true };
export type SpeechTurn = { speaker: Speaker; title: string | null; blocks: SpeechBlock[] };
export type SpeechPart = { turns: SpeechTurn[]; knot: { lead: string; promise: string } | null };

export type Ceremony = {
  id: string;
  date: string;
  place: string;
  lede: string;
  hero: PhotoId;
  film: { url: string; cover: PhotoId } | null;
  mosaic: MosaicRow[];
  speechPhoto: PhotoId;
  speeches: SpeechPart[];
  crosswordPhotos: PhotoId[] | null;
};

export type KeepsakeContent = {
  photos: Record<PhotoId, KeepsakePhoto>;
  closingPhoto: PhotoId;
  ceremonies: Ceremony[];
};
