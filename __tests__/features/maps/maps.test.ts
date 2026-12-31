import {
  getActiveTerminalFlights,
  getTerminalForGate,
} from '@/features/airport-map/utils/terminals';
import { buildSeatMap } from '@/features/seat-map/utils/buildSeatMap';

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
});
