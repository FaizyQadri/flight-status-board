import { useMemo, useState } from 'react';

import { useSeatSelectionStore } from '../store/seatSelectionStore';
import { buildSeatMap, type Seat } from '../utils/buildSeatMap';

export interface SeatSelection {
  seats: readonly Seat[];
  savedSeat: Seat | undefined;
  activeSeat: Seat | undefined;
  toggle: (seat: Seat) => void;
  dismiss: () => void;
  save: () => void;
  remove: () => void;
}

export const useSeatSelection = (
  flightId: string,
  storageKey: string = flightId,
): SeatSelection => {
  const seats = useMemo(() => buildSeatMap(flightId), [flightId]);
  const savedId = useSeatSelectionStore((state) => state.seatIdByFlight[storageKey]);
  const saveSeat = useSeatSelectionStore((state) => state.saveSeat);
  const removeSeat = useSeatSelectionStore((state) => state.removeSeat);
  const [activeId, setActiveId] = useState<string | null>(null);

  const findAvailable = (id: string | null | undefined) =>
    seats.find((seat) => seat.id === id && !seat.isOccupied);
  const dismiss = () => setActiveId(null);

  return {
    seats,
    savedSeat: findAvailable(savedId),
    activeSeat: findAvailable(activeId),
    toggle: (seat) => setActiveId((current) => (current === seat.id ? null : seat.id)),
    dismiss,
    save: () => {
      if (activeId) saveSeat(storageKey, activeId);
      dismiss();
    },
    remove: () => {
      removeSeat(storageKey);
      dismiss();
    },
  };
};
