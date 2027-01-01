import { BUSINESS_ROWS, SEAT_ROWS, type Seat } from './buildSeatMap';

export const SEAT_SIZE = 32;
export const CABIN_WIDTH = 300;

const ROW_HEIGHT = 38;
const CABIN_TOP = 122;
const SECTION_GAP = 30;

const COLUMN_X: Record<string, number> = { A: 20, B: 55, C: 90, D: 178, E: 213, F: 248 };

export const COLUMN_LETTERS = Object.keys(COLUMN_X);

export const getColumnX = (letter: string): number => COLUMN_X[letter] ?? 0;

export const getRowY = (row: number): number =>
  CABIN_TOP + (row - 1) * ROW_HEIGHT + (row > BUSINESS_ROWS ? SECTION_GAP : 0);

export const getSeatOrigin = ({ letter, row }: Seat) => ({
  x: getColumnX(letter),
  y: getRowY(row),
});

export const CABIN_HEIGHT = getRowY(SEAT_ROWS) + SEAT_SIZE + 24;

export const COLUMN_LABEL_Y = CABIN_TOP - 32;

export const CABIN_SECTIONS = [
  { label: 'BUSINESS', y: CABIN_TOP - 12 },
  { label: 'ECONOMY', y: getRowY(BUSINESS_ROWS + 1) - 12 },
] as const;
