
import { Player } from '../types';

/**
 * Converts board coordinates to SGF letters (0 -> 'a', 1 -> 'b', etc.)
 */
const toSgfCoord = (i: number) => String.fromCharCode(97 + i);

/**
 * Converts SGF letters to board coordinates
 */
const fromSgfCoord = (char: string) => char.charCodeAt(0) - 97;

export const generateSGF = (grid: Player[][], size: number): string => {
  let sgf = `(;GM[1]FF[4]CA[UTF-8]SZ[${size}]`;
  
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 'black') {
        sgf += `AB[${toSgfCoord(c)}${toSgfCoord(r)}]`;
      } else if (grid[r][c] === 'white') {
        sgf += `AW[${toSgfCoord(c)}${toSgfCoord(r)}]`;
      }
    }
  }
  
  sgf += ")";
  return sgf;
};

export const parseSGF = (sgf: string, size: number): Player[][] => {
  const newGrid: Player[][] = Array(size).fill(null).map(() => Array(size).fill(null));
  
  // Basic regex to find AB (Add Black) and AW (Add White) tags
  const blackMatches = sgf.matchAll(/AB\[([a-z]{2})\]/g);
  const whiteMatches = sgf.matchAll(/AW\[([a-z]{2})\]/g);
  
  // Also handle move tags B[...] and W[...] for simple SGFs
  const bMoves = sgf.matchAll(/B\[([a-z]{2})\]/g);
  const wMoves = sgf.matchAll(/W\[([a-z]{2})\]/g);

  const processMatch = (matches: IterableIterator<RegExpMatchArray>, color: 'black' | 'white') => {
    for (const match of matches) {
      const coords = match[1];
      const c = fromSgfCoord(coords[0]);
      const r = fromSgfCoord(coords[1]);
      if (r >= 0 && r < size && c >= 0 && c < size) {
        newGrid[r][c] = color;
      }
    }
  };

  processMatch(blackMatches, 'black');
  processMatch(whiteMatches, 'white');
  processMatch(bMoves, 'black');
  processMatch(wMoves, 'white');

  return newGrid;
};
