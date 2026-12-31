import sampleData from '@/features/flights/data/sample.json';
import { parseFlights } from '@/features/flights/utils/parseFlights';

import { createFlight } from '../../helpers/createFlight';

describe('parseFlights', () => {
  it('reads every record of the bundled sample', () => {
    expect(parseFlights(sampleData)).toHaveLength(sampleData.length);
  });

  it('normalises codes and tolerates a missing gate', () => {
    const { gate, ...withoutGate } = createFlight({ id: ' fz101 ', destination: 'cmb' });
    expect(gate).toBe('B12');
    expect(parseFlights([withoutGate])).toEqual([createFlight({ gate: '' })]);
  });

  it('drops invalid and duplicate records but keeps the valid ones', () => {
    const payload = [
      createFlight(),
      createFlight({ gate: 'A1' }),
      { ...createFlight({ id: 'FZ1' }), status: 'unknown' },
      { ...createFlight({ id: 'FZ2' }), scheduledTime: 'tomorrow' },
      null,
    ];
    expect(parseFlights(payload)).toEqual([createFlight()]);
  });

  it.each([null, {}, 'text', [{ name: 'Wireless Headphones', price: 59.99 }]])(
    'rejects a payload that is not flight data: %j',
    (payload) => expect(parseFlights(payload)).toBeNull(),
  );

  it('accepts an empty board', () => expect(parseFlights([])).toEqual([]));
});
