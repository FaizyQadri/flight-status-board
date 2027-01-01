import {
  getFlightAccessibilityLabel,
  getScheduleNote,
  getStatusAdvice,
} from '@/features/flights/utils/flightLabels';
import { MINUTE_MS } from '@/shared/utils/time';

import { createFlight } from '../../helpers/createFlight';

const flight = createFlight({ gate: 'B12' });
const scheduledAt = Date.parse(flight.scheduledTime);

describe('getStatusAdvice', () => {
  it('sends boarding passengers to the gate', () => {
    expect(getStatusAdvice({ ...flight, status: 'boarding' })).toBe('Boarding now at gate B12.');
    expect(getStatusAdvice({ ...flight, status: 'boarding', gate: '' })).toBe('Boarding now.');
  });

  it.each(['delayed', 'cancelled'] as const)('explains what to do when %s', (status) =>
    expect(getStatusAdvice({ ...flight, status })).not.toBeNull(),
  );

  it.each(['on_time', 'landed'] as const)('stays quiet when %s', (status) =>
    expect(getStatusAdvice({ ...flight, status })).toBeNull(),
  );
});

describe('getScheduleNote', () => {
  const arrival = createFlight({ origin: 'KHI', destination: 'DXB' });

  it.each([
    ['a departure ahead', flight, -30, 'Departure in 30m'],
    ['an arrival ahead', arrival, -30, 'Arrival in 30m'],
    ['a flight past its scheduled time', flight, 8, 'Scheduled 8m ago'],
    ['a cancelled flight', { ...flight, status: 'cancelled' } as const, -30, 'Scheduled in 30m'],
  ])('describes %s', (_, current, minutes, note) =>
    expect(getScheduleNote(current, scheduledAt + minutes * MINUTE_MS)).toBe(note),
  );
});

describe('getFlightAccessibilityLabel', () => {
  it('reads the whole card, including a missing gate', () => {
    expect(getFlightAccessibilityLabel(flight)).toMatch(
      /^Flight FZ101, Dubai to Colombo, .*gate B12$/,
    );
    expect(getFlightAccessibilityLabel({ ...flight, gate: '' })).toMatch(/gate to be announced$/);
  });
});
