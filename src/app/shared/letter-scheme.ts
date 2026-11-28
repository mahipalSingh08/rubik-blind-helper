/**
 * Single source of truth for the custom 3x3 BLD lettering scheme:
 * - Centers: U, L, F, R, B, D
 * - 24 edge/corner stickers: A–W plus Y (no X)
 * - Y occupies the UF edge / UFR corner slot (old Speffz 'C') and is the default buffer
 * - C occupies the DL edge / DBL corner slot (old Speffz 'X')
 */

export const CUBE_LETTERS: string[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H',
  'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P',
  'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'Y'
];

/** Physical sticker order matching cube-engine array indices 0..23. */
export const PHYSICAL_SLOT_LETTERS: string[] = [
  'A', 'B', 'Y', 'D', 'E', 'F', 'G', 'H',
  'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P',
  'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'C'
];

export const DEFAULT_EDGE_BUFFER = 'Y';
export const DEFAULT_CORNER_BUFFER = 'Y';

export const LETTER_TO_INDEX: Record<string, number> = PHYSICAL_SLOT_LETTERS.reduce(
  (acc, letter, idx) => {
    acc[letter] = idx;
    return acc;
  },
  {} as Record<string, number>
);

export const EDGE_POSITIONS: Record<string, string> = {
  A: 'UB', B: 'UR', Y: 'UF', D: 'UL',
  E: 'LU', F: 'LF', G: 'LD', H: 'LB',
  I: 'FU', J: 'FR', K: 'FD', L: 'FL',
  M: 'RU', N: 'RB', O: 'RD', P: 'RF',
  Q: 'BU', R: 'BL', S: 'BD', T: 'BR',
  U: 'DF', V: 'DR', W: 'DB', C: 'DL'
};

export const CORNER_POSITIONS: Record<string, string> = {
  A: 'UBL', B: 'UBR', Y: 'UFR', D: 'UFL',
  E: 'LUB', F: 'LUF', G: 'LDF', H: 'LDB',
  I: 'FUL', J: 'FUR', K: 'FDR', L: 'FDL',
  M: 'RUF', N: 'RUB', O: 'RDB', P: 'RDF',
  Q: 'BUR', R: 'BUL', S: 'BDL', T: 'BDR',
  U: 'DFL', V: 'DFR', W: 'DBR', C: 'DBL'
};

export const EDGE_PIECES: string[][] = [
  ['A', 'Q'], ['B', 'M'], ['Y', 'I'], ['D', 'E'],
  ['R', 'H'], ['T', 'N'], ['J', 'P'], ['L', 'F'],
  ['W', 'S'], ['V', 'O'], ['U', 'K'], ['C', 'G']
];

export const CORNER_PIECES: string[][] = [
  ['A', 'R', 'E'], ['B', 'N', 'Q'], ['Y', 'J', 'M'], ['D', 'F', 'I'],
  ['C', 'H', 'S'], ['W', 'T', 'O'], ['V', 'P', 'K'], ['U', 'L', 'G']
];

export const STICKER_COLOR_MAP: Record<string, string> = {
  A: '#ffffff', B: '#ffffff', Y: '#ffffff', D: '#ffffff', // U (White)
  E: '#ff9800', F: '#ff9800', G: '#ff9800', H: '#ff9800', // L (Orange)
  I: '#4caf50', J: '#4caf50', K: '#4caf50', L: '#4caf50', // F (Green)
  M: '#f44336', N: '#f44336', O: '#f44336', P: '#f44336', // R (Red)
  Q: '#2196f3', R: '#2196f3', S: '#2196f3', T: '#2196f3', // B (Blue)
  U: '#ffeb3b', V: '#ffeb3b', W: '#ffeb3b', C: '#ffeb3b'  // D (Yellow)
};

export function getLetterIndex(letter: string): number {
  return LETTER_TO_INDEX[letter.toUpperCase()] ?? -1;
}

export function isValidCubeLetter(letter: string): boolean {
  return getLetterIndex(letter) !== -1;
}

/** Translate custom-scheme text to standard Speffz (Y->C, C->X) for external Speffz APIs. */
export function customToSpeffz(text: string): string {
  return text
    .toUpperCase()
    .replace(/Y/g, '\u0000')
    .replace(/C/g, 'X')
    .replace(/\u0000/g, 'C');
}

/** Translate standard Speffz text to custom scheme (C->Y, X->C). */
export function speffzToCustom(text: string): string {
  return text
    .toUpperCase()
    .replace(/C/g, 'Y')
    .replace(/X/g, 'C');
}

/** Remap a saved Speffz target key (where C was buffer and X was DL/DBL) -> X becomes C. */
export function migrateTargetKeyXtoC(key: string): string {
  return key.toUpperCase().replace(/X/g, 'C');
}
