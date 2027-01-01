import { DEFAULT_PREFERENCES } from '@/features/notifications/store/preferencesStore';
import type { NotificationPreferences } from '@/features/notifications/types';
import { getFlightAlerts, getFlightReminders } from '@/features/notifications/utils/flightAlerts';
import { MINUTE_MS } from '@/shared/utils/time';

import { createFlight } from '../../helpers/createFlight';

const preferences: NotificationPreferences = { ...DEFAULT_PREFERENCES, enabled: true };
const watchedIds = ['FZ101@2025-09-01'];
const before = createFlight();

describe('getFlightAlerts', () => {
  const alertsFor = (changes: Partial<typeof before>, overrides = {}) =>
    getFlightAlerts({
      previous: [before],
      current: [{ ...before, ...changes }],
      watchedIds,
      preferences,
      ...overrides,
    });

  it('describes a status change on a saved flight', () => {
    expect(alertsFor({ status: 'boarding' })).toEqual([
      {
        flightId: 'FZ101',
        title: 'FZ101 is boarding',
        body: 'Your flight to Colombo is boarding now at gate B12.',
      },
    ]);
  });

  it('reports a status and a gate change separately', () => {
    const titles = alertsFor({ status: 'delayed', gate: 'B14' }).map(({ title }) => title);
    expect(titles).toEqual(['FZ101 is delayed', 'FZ101 gate changed']);
  });

  it.each([
    ['nothing changed', {}, {}],
    ['the flight is not saved', { status: 'cancelled' }, { watchedIds: [] }],
    ['the alert type is off', { status: 'landed' }, {}],
    ['notifications are off', { status: 'cancelled' }, { preferences: DEFAULT_PREFERENCES }],
    ['it is a different day', { status: 'delayed', scheduledTime: '2025-09-02T08:30:00.000Z' }, {}],
  ] as const)('stays quiet when %s', (_label, changes, overrides) =>
    expect(alertsFor(changes, overrides)).toEqual([]),
  );

  it('does not repeat a delay once a delayed flight has boarded', () => {
    const boarding = createFlight({ status: 'boarding' });
    const delayed = createFlight({ status: 'delayed' });
    const input = { previous: [boarding], current: [delayed], watchedIds, preferences };
    expect(getFlightAlerts(input)).toEqual([]);
  });
});

describe('getFlightReminders', () => {
  const departure = Date.parse(before.scheduledTime);
  const now = departure - 90 * MINUTE_MS;

  it('schedules a reminder ahead of the flight', () => {
    expect(getFlightReminders({ flights: [before], watchedIds, preferences, now })).toEqual([
      {
        flightId: 'FZ101',
        fireAt: departure - 60 * MINUTE_MS,
        title: 'FZ101 departs in 60 minutes',
        body: 'Scheduled for 12:30 to Colombo at gate B12.',
      },
    ]);
  });

  it('counts a delayed reminder back from the estimated time', () => {
    const delayed = createFlight({
      status: 'delayed',
      estimatedTime: new Date(departure + 45 * MINUTE_MS).toISOString(),
    });
    // 30 minutes before the original departure: the old reminder would
    // already have fired, the estimated one is still ahead.
    const reminders = getFlightReminders({
      flights: [delayed],
      watchedIds,
      preferences,
      now: departure - 30 * MINUTE_MS,
    });
    expect(reminders).toEqual([
      {
        flightId: 'FZ101',
        fireAt: departure - 15 * MINUTE_MS,
        title: 'FZ101 departs in 60 minutes',
        body: 'Estimated for 13:15 to Colombo at gate B12.',
      },
    ]);
  });

  it('does not remind for a departed flight or another day', () => {
    const departed = [createFlight({ status: 'departed' })];
    expect(getFlightReminders({ flights: departed, watchedIds, preferences, now })).toEqual([]);
    expect(
      getFlightReminders({ flights: [before], watchedIds: ['FZ101@2025-09-02'], preferences, now }),
    ).toEqual([]);
  });

  it('skips cancelled flights, past reminders and disabled reminders', () => {
    const flights = [before];
    const cancelled = [createFlight({ status: 'cancelled' })];
    const off = { ...preferences, reminderLeadMinutes: 0 } as const;
    expect(getFlightReminders({ flights: cancelled, watchedIds, preferences, now })).toEqual([]);
    expect(getFlightReminders({ flights, watchedIds, preferences, now: departure })).toEqual([]);
    expect(getFlightReminders({ flights, watchedIds, preferences: off, now })).toEqual([]);
  });
});
