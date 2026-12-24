'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  boardWords,
  cellKey,
  cluesNotOnTheBoard,
  numberAt,
  solution,
  type BoardWord,
} from './boardFromTheNight';
import styles from './keepsake.module.css';

const SAVED_LETTERS = 'keepsake-crossword';
const allCells = Array.from({ length: BOARD_ROWS * BOARD_COLUMNS }, (_, i) =>
  cellKey(Math.floor(i / BOARD_COLUMNS), i % BOARD_COLUMNS),
);
const wordsAt = (key: string) => boardWords.filter((word) => word.cells.includes(key));

const readSavedLetters = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_LETTERS) ?? '{}');
  } catch {
    return {};
  }
};
const saveLetters = (letters: Record<string, string>) => {
  try {
    localStorage.setItem(SAVED_LETTERS, JSON.stringify(letters));
  } catch {}
};

const ClueList = ({ heading, words, active, onPick }: {
  heading: string;
  words: BoardWord[];
  active: BoardWord;
  onPick: (word: BoardWord) => void;
}) => (
  <div>
    <h4>{heading}</h4>
    <ol>
      {words.map((word) => (
        <li key={word.answer}>
          <button type="button" aria-pressed={word === active} onClick={() => onPick(word)}>
            <span>{word.number}</span>
            {word.clue}
          </button>
        </li>
      ))}
    </ol>
  </div>
);

const CrosswordBoard = () => {
  const [playing, setPlaying] = useState(false);
  const [letters, setLetters] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [active, setActive] = useState<BoardWord>(boardWords[0]);
  const [cursor, setCursor] = useState(boardWords[0].cells[0]);
  const typingRef = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => setLetters(readSavedLetters()), []);

  const activeCells = useMemo(() => new Set(active.cells), [active]);
  const across = boardWords.filter((word) => word.direction === 'across');
  const down = boardWords.filter((word) => word.direction === 'down');
  const solved = [...solution].every(([key, letter]) => letters[key] === letter);

  const startTyping = () => typingRef.current?.focus({ preventScroll: true });

  const pickCell = (key: string) => {
    const options = wordsAt(key);
    const next = key === cursor && options.length > 1 ? options.find((word) => word !== active) : undefined;
    setActive(next ?? options.find((word) => word === active) ?? options[0]);
    setCursor(key);
    if (playing) startTyping();
  };
  const pickWord = (word: BoardWord) => {
    setActive(word);
    setCursor(word.cells.find((key) => !letters[key]) ?? word.cells[0]);
    boardRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (playing) startTyping();
  };
  const moveAlongWord = (by: number) => {
    const next = active.cells[active.cells.indexOf(cursor) + by];
    if (next) setCursor(next);
  };
  const write = (letter: string) => {
    const next = { ...letters, [cursor]: letter };
    if (!letter) delete next[cursor];
    setLetters(next);
    saveLetters(next);
    setChecked(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const [row, column] = cursor.split(',').map(Number);
    const arrows: Record<string, string> = {
      ArrowUp: cellKey(row - 1, column),
      ArrowDown: cellKey(row + 1, column),
      ArrowLeft: cellKey(row, column - 1),
      ArrowRight: cellKey(row, column + 1),
    };
    const destination = arrows[event.key];
    if (destination) {
      event.preventDefault();
      if (!solution.has(destination)) return;
      setCursor(destination);
      const direction = event.key === 'ArrowUp' || event.key === 'ArrowDown' ? 'down' : 'across';
      const options = wordsAt(destination);
      setActive(options.find((word) => word.direction === direction) ?? options[0]);
    } else if (event.key === 'Backspace' && playing) {
      event.preventDefault();
      if (letters[cursor]) write('');
      else moveAlongWord(-1);
    }
  };
  const onType = (typed: string) => {
    if (!playing) return;
    const letter = typed.slice(-1).toUpperCase();
    if (!/[A-Z0-9]/.test(letter)) return;
    write(letter);
    moveAlongWord(1);
  };

  const clearAndPlay = () => {
    flushSync(() => {
      setLetters({});
      setChecked(false);
      setPlaying(true);
      setCursor(active.cells[0]);
    });
    saveLetters({});
    startTyping();
  };

  const [cursorRow, cursorColumn] = cursor.split(',').map(Number);

  return (
    <div className={styles.crossword}>
      <div ref={boardRef} className={styles.boardFrame}>
        <div className={styles.board} style={{ '--columns': BOARD_COLUMNS, '--rows': BOARD_ROWS } as CSSProperties}>
          {allCells.map((key) => {
            const answer = solution.get(key);
            if (!answer) return <span key={key} className={styles.emptyCell} />;
            const letter = playing ? letters[key] ?? '' : answer;
            const wrong = playing && checked && letter && letter !== answer;
            const classes = [
              styles.cell,
              letter && styles.cellFilled,
              activeCells.has(key) && styles.cellActive,
              playing && key === cursor && styles.cellCursor,
              wrong && styles.cellWrong,
            ];
            return (
              <button
                key={key}
                type="button"
                tabIndex={-1}
                className={classes.filter(Boolean).join(' ')}
                onClick={() => pickCell(key)}
                aria-label={letter || 'Empty square'}
              >
                {numberAt(key) && <sup>{numberAt(key)}</sup>}
                {letter}
              </button>
            );
          })}
          <input
            ref={typingRef}
            className={styles.typing}
            style={{ '--row': cursorRow, '--column': cursorColumn } as CSSProperties}
            value=""
            onChange={(event) => onType(event.target.value)}
            onKeyDown={onKeyDown}
            readOnly={!playing}
            aria-label={`${active.number} ${active.direction}: ${active.clue}`}
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </div>
      </div>

      <div className={styles.clue} aria-live="polite">
        <p className={styles.clueText}>
          <span>
            {active.number} {active.direction}
          </span>
          {active.clue}
        </p>
        {active.clueGivenTo && <p className={styles.clueHolder}>{active.clueGivenTo} was given this one.</p>}
      </div>

      <div className={styles.boardActions}>
        {playing ? (
          <>
            <button type="button" onClick={() => setChecked(true)}>
              Check my letters
            </button>
            <button type="button" onClick={() => setPlaying(false)}>
              Show the answers
            </button>
            {checked && <p role="status">{solved ? 'Every square is right.' : 'Squares marked in red are wrong.'}</p>}
          </>
        ) : (
          <>
            <button type="button" onClick={clearAndPlay}>
              Clear the board and play
            </button>
            {Object.keys(letters).length > 0 && (
              <button type="button" onClick={() => setPlaying(true)}>
                Go back to my letters
              </button>
            )}
          </>
        )}
      </div>

      <div className={styles.clueLists}>
        <ClueList heading="Across" words={across} active={active} onPick={pickWord} />
        <ClueList heading="Down" words={down} active={active} onPick={pickWord} />
      </div>

      <details className={styles.moreClues}>
        <summary>{cluesNotOnTheBoard.length} more clues that weren’t on the board</summary>
        <dl>
          {cluesNotOnTheBoard.map(({ answer, clue }) => (
            <div key={answer}>
              <dt>{clue}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
};

export default CrosswordBoard;
