import type { Flight } from '@/features/flights/types';
import { simulateFlight } from '@/features/flights/utils/simulateFlights';
import { HOUR_MS, MINUTE_MS } from '@/shared/utils/time';

import { createFlight } from '../../helpers/createFlight';

const SCHEDULED = Date.parse('2026-03-10T08:30:00Z');

const statusAt = (flight: Flight, minutesFromSchedule: number) =>
  simulateFlight(flight, SCHEDULED + minutesFromSchedule * MINUTE_MS).status;

describe('simulateFlight', () => {
  it('keeps the time of day and moves the date close to now', () => {
    const start = Date.parse('2026-03-10T00:00:00Z');
    for (let hour = 0; hour < 24; hour += 1) {
      const now = start + hour * HOUR_MS;
      const { scheduledTime } = simulateFlight(createFlight(), now);
      const offset = Date.parse(scheduledTime) - now;
      expect(scheduledTime).toMatch(/T08:30:00\.000Z$/);
      expect(offset).toBeGreaterThanOrEqual(-8 * HOUR_MS);
      expect(offset).toBeLessThan(16 * HOUR_MS);
    }
  });

  it.each([
    [-60, 'on_time'],
    [-40, 'boarding'],
    [-1, 'boarding'],
    [0, 'departed'],
    [264, 'departed'],
    [265, 'landed'],
  ])('moves an on-time departure through its phases at %i minutes', (minutes, status) =>
    expect(statusAt(createFlight(), minutes)).toBe(status),
  );

  it.each([
    [-181, 'on_time'],
    [-180, 'delayed'],
    [0, 'delayed'],
    [5, 'boarding'],
    [44, 'boarding'],
    [45, 'departed'],
    [120, 'departed'],
    [310, 'landed'],
  ])('announces and applies a delay at %i minutes', (minutes, status) =>
    expect(statusAt(createFlight({ status: 'delayed' }), minutes)).toBe(status),
  );

  it.each([
    [-241, 'on_time'],
    [-240, 'cancelled'],
    [300, 'cancelled'],
  ])('announces a cancellation at %i minutes', (minutes, status) =>
    expect(statusAt(createFlight({ status: 'cancelled' }), minutes)).toBe(status),
  );

  it('carries the estimated time once a delay is announced', () => {
    const delayed = createFlight({ status: 'delayed' });
    const before = simulateFlight(delayed, SCHEDULED - 181 * MINUTE_MS);
    const announced = simulateFlight(delayed, SCHEDULED - 60 * MINUTE_MS);
    expect(before.estimatedTime).toBeUndefined();
    expect(announced.estimatedTime).toBe(new Date(SCHEDULED + 45 * MINUTE_MS).toISOString());
    expect(simulateFlight(createFlight(), SCHEDULED).estimatedTime).toBeUndefined();
  });

  it.each([
    [-10, 'on_time'],
    [0, 'landed'],
  ])('lands an arrival at its scheduled time (%i minutes)', (minutes, status) => {
    const arrival = createFlight({ origin: 'KHI', destination: 'DXB' });
    expect(statusAt(arrival, minutes)).toBe(status);
  });
});
