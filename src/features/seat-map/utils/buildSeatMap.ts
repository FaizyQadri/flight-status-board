import { createSeededRandom, hashString } from '@/shared/utils/hash';

export type SeatClass = 'business' | 'extra_legroom' | 'economy';

export interface Seat {
  id: string;
  row: number;
  letter: string;
  seatClass: SeatClass;
  isOccupied: boolean;
}

const BUSINESS_ROWS = 3;
const TOTAL_ROWS = 28;
const EXTRA_LEGROOM_ROWS = [4, 15, 16];
const BUSINESS_LETTERS = ['A', 'C', 'D', 'F'];
const ECONOMY_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const MIN_OCCUPANCY = 0.45;
const OCCUPANCY_RANGE = 0.4;

export const SEAT_ROWS = TOTAL_ROWS;

const getSeatClass = (row: number): SeatClass => {
  if (row <= BUSINESS_ROWS) return 'business';
  return EXTRA_LEGROOM_ROWS.includes(row) ? 'extra_legroom' : 'economy';
};

export const buildSeatMap = (flightId: string): Seat[] => {
  const random = createSeededRandom(hashString(flightId));
  const occupancy = MIN_OCCUPANCY + random() * OCCUPANCY_RANGE;

  return Array.from({ length: TOTAL_ROWS }, (_, index) => index + 1).flatMap((row) => {
    const seatClass = getSeatClass(row);
    const letters = seatClass === 'business' ? BUSINESS_LETTERS : ECONOMY_LETTERS;
    return letters.map((letter) => ({
      id: `${row}${letter}`,
      row,
      letter,
      seatClass,
      isOccupied: random() < occupancy,
    }));
  });
};
