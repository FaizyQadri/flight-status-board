import {
  getActiveTerminalFlights,
  getTerminalForGate,
} from '@/features/airport-map/utils/terminals';
import { buildSeatMap } from '@/features/seat-map/utils/buildSeatMap';
import { describeSeat } from '@/features/seat-map/utils/seatLabels';
import {
  CABIN_HEIGHT,
  CABIN_WIDTH,
  getSeatOrigin,
  SEAT_SIZE,
} from '@/features/seat-map/utils/seatLayout';

import { createFlight } from '../../helpers/createFlight';

describe('airport terminals', () => {
  it.each([
    ['B12', 'T3'],
    ['D8', 'T1'],
    ['F4', 'T2'],
    ['', undefined],
    ['Z1', undefined],
  ])('maps gate "%s" to %s', (gate, terminalId) =>
    expect(getTerminalForGate(gate)?.id).toBe(terminalId),
  );

  it('lists only active flights of the terminal', () => {
    const active = createFlight();
    const flights = [
      active,
      createFlight({ id: 'FZ1', status: 'landed' }),
      createFlight({ id: 'FZ2', status: 'cancelled' }),
      createFlight({ id: 'FZ3', gate: 'F4' }),
    ];
    expect(getActiveTerminalFlights(flights, 'T3')).toEqual([active]);
  });
});

describe('buildSeatMap', () => {
  it('is stable for a flight and different between flights', () => {
    expect(buildSeatMap('FZ101')).toEqual(buildSeatMap('FZ101'));
    expect(buildSeatMap('FZ101')).not.toEqual(buildSeatMap('FZ111'));
  });

  it('builds unique seats for 3 business and 25 economy rows', () => {
    const seats = buildSeatMap('FZ101');
    expect(new Set(seats.map(({ id }) => id)).size).toBe(3 * 4 + 25 * 6);
  });

  it.each([
    ['1A', 'Business · Window'],
    ['1C', 'Business · Aisle'],
    ['4B', 'Extra legroom · Middle'],
    ['20F', 'Economy · Window'],
  ])('describes seat %s as %s', (seatId, description) => {
    const seat = buildSeatMap('FZ101').find(({ id }) => id === seatId);
    expect(seat && describeSeat(seat)).toBe(description);
  });

  it('places every seat inside the cabin without overlaps', () => {
    const origins = buildSeatMap('FZ101').map(getSeatOrigin);
    expect(new Set(origins.map(({ x, y }) => `${x}:${y}`)).size).toBe(origins.length);
    for (const { x, y } of origins) {
      expect(x).toBeGreaterThan(0);
      expect(x + SEAT_SIZE).toBeLessThan(CABIN_WIDTH);
      expect(y + SEAT_SIZE).toBeLessThan(CABIN_HEIGHT);
    }
  });
});
