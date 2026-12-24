import type { Ceremony, Speaker } from './keepsakeTypes';

export type ContentsEntry = { anchor: string; label: string; speaker?: Speaker; passages?: ContentsEntry[] };

export const turnAnchor = (ceremonyId: string, part: number, turn: number) => `${ceremonyId}-said-${part}-${turn}`;
export const promiseAnchor = (ceremonyId: string) => `${ceremonyId}-promise`;

const passagesOf = ({ id, speeches }: Ceremony): ContentsEntry[] =>
  speeches.flatMap(({ turns, knot }, part) => {
    const titled = turns.flatMap(({ title, speaker }, turn) =>
      title ? [{ anchor: turnAnchor(id, part, turn), label: title, speaker }] : [],
    );
    return knot ? [...titled, { anchor: promiseAnchor(id), label: 'The promise' }] : titled;
  });

export const contentsOf = (ceremony: Ceremony): ContentsEntry[] => {
  const { id, film, crosswordPhotos } = ceremony;
  return [
    ...(film ? [{ anchor: `${id}-film`, label: 'The film' }] : []),
    { anchor: `${id}-photos`, label: 'Photos' },
    { anchor: `${id}-words`, label: 'What we said', passages: passagesOf(ceremony) },
    ...(crosswordPhotos ? [{ anchor: `${id}-crossword`, label: 'The crossword' }] : []),
  ];
};
