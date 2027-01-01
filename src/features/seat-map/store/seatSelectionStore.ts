import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createPersistOptions } from '@/shared/storage/createPersistOptions';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';

export interface SeatSelectionState {
  seatIdByFlight: Record<string, string>;
  saveSeat: (flightId: string, seatId: string) => void;
  removeSeat: (flightId: string) => void;
}

type PersistedSeatSelection = Pick<SeatSelectionState, 'seatIdByFlight'>;

const readSeatIds = (persisted: unknown): Record<string, string> => {
  const stored = (persisted as Partial<PersistedSeatSelection> | null | undefined)?.seatIdByFlight;
  if (typeof stored !== 'object' || stored === null) return {};
  return Object.fromEntries(
    Object.entries(stored).filter(([, seatId]) => typeof seatId === 'string'),
  );
};

export const createSeatSelectionStore = () =>
  create<SeatSelectionState>()(
    persist<SeatSelectionState, [], [], PersistedSeatSelection>(
      (set) => ({
        seatIdByFlight: {},
        saveSeat: (flightId, seatId) =>
          set((state) => ({ seatIdByFlight: { ...state.seatIdByFlight, [flightId]: seatId } })),
        removeSeat: (flightId) =>
          set((state) => {
            const { [flightId]: _removed, ...seatIdByFlight } = state.seatIdByFlight;
            return { seatIdByFlight };
          }),
      }),
      createPersistOptions({
        key: STORAGE_KEYS.seatSelection,
        select: ({ seatIdByFlight }) => ({ seatIdByFlight }),
        restore: (persisted) => ({ seatIdByFlight: readSeatIds(persisted) }),
      }),
    ),
  );

export const useSeatSelectionStore = createSeatSelectionStore();
