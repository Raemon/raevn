import { crossword, type CrosswordEntry } from '../crossword/crosswordSvg';

// The board as it hung in the room, read off the photos of it. The words and
// clues are crossword.json's; the layout there is a different, larger one that
// was not the one built.

export const BOARD_ROWS = 18;
export const BOARD_COLUMNS = 32;

const ACROSS: [string, number, number][] = [
  ['PRESIDIO', 0, 3],
  ['CRANBERRY', 3, 8],
  ['BLACKHOLES', 3, 18],
  ['RIFLERY', 4, 0],
  ['SLIDERULE', 5, 19],
  ['CONCLAVE', 6, 11],
  ['PLATETECTONICS', 8, 14],
  ['MONDAY', 10, 18],
  ['IRELAND', 10, 25],
  ['TUNNEL', 11, 2],
  ['SQUARE', 12, 12],
  ['CHESS', 13, 0],
  ['ZERO', 14, 9],
  ['WEDDING', 16, 9],
  ['DILBERT', 17, 0],
  ['TUESDAY', 17, 18],
];
const DOWN: [string, number, number][] = [
  ['AMERICAN', 0, 1],
  ['SAUCY', 0, 6],
  ['MICROSCOPE', 0, 14],
  ['ARCHAEOLOGY', 0, 23],
  ['HALLOWEEN', 2, 20],
  ['REBOOT', 3, 9],
  ['RADIO', 4, 5],
  ['THEGUILD', 5, 7],
  ['PAPAL', 5, 16],
  ['PULSAR', 10, 3],
  ['MEANING', 10, 15],
  ['DRAGON', 10, 31],
  ['SPHERE', 11, 10],
  ['TEXACO', 11, 17],
  ['SWORD', 12, 12],
  ['HEIST', 13, 6],
  ['ISS', 15, 21],
];

export type BoardWord = {
  answer: string;
  direction: 'across' | 'down';
  number: number;
  cells: string[];
  clue: string;
  clueGivenTo: string | null;
};

const entryFor = (answer: string): CrosswordEntry => {
  const entry = crossword.entries.find((candidate) => candidate.answer === answer);
  if (!entry) throw new Error(`No clue for ${answer}`);
  return entry;
};

export const cellKey = (row: number, column: number) => `${row},${column}`;

const placements = [
  ...ACROSS.map(([answer, row, column]) => ({ answer, row, column, direction: 'across' as const })),
  ...DOWN.map(([answer, row, column]) => ({ answer, row, column, direction: 'down' as const })),
];

const startNumbers = new Map<string, number>();
placements
  .map(({ row, column }) => ({ row, column }))
  .sort((a, b) => a.row - b.row || a.column - b.column)
  .forEach(({ row, column }) => {
    const key = cellKey(row, column);
    if (!startNumbers.has(key)) startNumbers.set(key, startNumbers.size + 1);
  });

export const solution = new Map<string, string>();

export const boardWords: BoardWord[] = placements
  .map(({ answer, row, column, direction }) => {
    const cells = [...answer].map((letter, i) => {
      const key = direction === 'across' ? cellKey(row, column + i) : cellKey(row + i, column);
      const crossing = solution.get(key);
      if (crossing && crossing !== letter) throw new Error(`${answer} does not fit at ${key}`);
      solution.set(key, letter);
      return key;
    });
    const { clue, clueGivenTo } = entryFor(answer);
    return {
      answer,
      direction,
      cells,
      number: startNumbers.get(cellKey(row, column)) as number,
      clue: clue ?? '',
      clueGivenTo,
    };
  })
  .sort((a, b) => a.number - b.number);

export const numberAt = (key: string) => startNumbers.get(key);

const onTheBoard = new Set(boardWords.map((word) => word.answer));

export const cluesNotOnTheBoard = crossword.entries
  .filter((entry) => entry.clue && !onTheBoard.has(entry.answer))
  .map(({ answerAsWritten, clue, clueGivenTo }) => ({ answer: answerAsWritten, clue: clue as string, clueGivenTo }));
