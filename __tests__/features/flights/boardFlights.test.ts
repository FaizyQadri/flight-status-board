import {
  getFlightKey,
  matchesQuery,
  selectBoard,
  sortForBoard,
  withDepartedStatus,
} from '@/features/flights/utils/boardFlights';
import { MINUTE_MS } from '@/shared/utils/time';

import { createFlight } from '../../helpers/createFlight';

const NOW = Date.parse('2025-09-01T08:00:00Z');

const colombo = createFlight();
const male = createFlight({ id: 'FZ151', destination: 'MLE', status: 'delayed' });
const fromKarachi = createFlight({ id: 'FZ112', origin: 'KHI', destination: 'DXB' });
const flights = [colombo, male, fromKarachi];

describe('matchesQuery', () => {
  it.each(['FZ101', 'fz 101', '101', 'cmb', 'Colombo', 'bandaranaike', '', '   '])(
    'matches a departure with "%s"',
    (query) => expect(matchesQuery(colombo, query)).toBe(true),
  );

  it.each(['DXB', 'Dubai', 'Karachi', 'FZ102'])('does not match a departure with "%s"', (query) =>
    expect(matchesQuery(colombo, query)).toBe(false),
  );

  it('ignores accents', () => expect(matchesQuery(male, 'male')).toBe(true));

  it.each(['DXB', 'KHI', 'karachi'])('matches an arrival with "%s"', (query) =>
    expect(matchesQuery(fromKarachi, query)).toBe(true),
  );
});

describe('selectBoard', () => {
  const base = { query: '', status: 'all', now: NOW } as const;

  it('splits departures and arrivals', () => {
    const departures = selectBoard(flights, { ...base, direction: 'departures' });
    const arrivals = selectBoard(flights, { ...base, direction: 'arrivals' });
    expect(departures.flights).toEqual([colombo, male]);
    expect(arrivals.flights).toEqual([fromKarachi]);
  });

  it('combines the status filter with the search', () => {
    const query = { ...base, direction: 'departures', status: 'delayed' } as const;
    expect(selectBoard(flights, query).flights).toEqual([male]);
    expect(selectBoard(flights, { ...query, query: 'colombo' }).flights).toEqual([]);
  });

  it('counts every status in the search results, whatever filter is active', () => {
    const board = selectBoard(flights, { ...base, direction: 'departures', status: 'delayed' });
    expect(board.counts).toEqual({
      all: 2,
      on_time: 1,
      delayed: 1,
      cancelled: 0,
      boarding: 0,
      departed: 0,
      landed: 0,
    });
  });
});

describe('sortForBoard', () => {
  it('lists upcoming flights first and older flights last, most recent first', () => {
    const at = (id: string, time: string) =>
      createFlight({ id, scheduledTime: `2025-09-01T${time}:00.000Z` });
    const sorted = sortForBoard(
      [at('OLDEST', '02:00'), at('LATER', '12:00'), at('OLD', '05:00'), at('RECENT', '07:30')],
      NOW,
    );
    expect(sorted.map(({ id }) => id)).toEqual(['RECENT', 'LATER', 'OLD', 'OLDEST']);
  });
});

describe('withDepartedStatus', () => {
  const scheduledAt = Date.parse(colombo.scheduledTime);

  it.each(['on_time', 'boarding'] as const)(
    'marks a %s departure as departed once its time has passed',
    (status) => {
      const flight = { ...colombo, status };
      expect(withDepartedStatus(flight, scheduledAt - MINUTE_MS).status).toBe(status);
      expect(withDepartedStatus(flight, scheduledAt).status).toBe('departed');
      expect(withDepartedStatus(flight, scheduledAt + 30 * MINUTE_MS).status).toBe('departed');
    },
  );

  it('waits for the estimated time of a delayed departure', () => {
    const delayed = {
      ...colombo,
      status: 'delayed' as const,
      estimatedTime: new Date(scheduledAt + 45 * MINUTE_MS).toISOString(),
    };
    expect(withDepartedStatus(delayed, scheduledAt + 30 * MINUTE_MS).status).toBe('delayed');
    expect(withDepartedStatus(delayed, scheduledAt + 45 * MINUTE_MS).status).toBe('departed');
  });

  it('leaves cancelled, landed and arrival flights alone', () => {
    const after = scheduledAt + 30 * MINUTE_MS;
    expect(withDepartedStatus({ ...colombo, status: 'cancelled' }, after).status).toBe('cancelled');
    expect(withDepartedStatus({ ...colombo, status: 'landed' }, after).status).toBe('landed');
    expect(withDepartedStatus(fromKarachi, after).status).toBe('on_time');
  });
});

describe('getFlightKey', () => {
  it('scopes a saved flight to its Dubai-local date', () => {
    expect(getFlightKey(colombo)).toBe('FZ101@2025-09-01');
    const nextDay = { ...colombo, scheduledTime: '2025-09-02T08:30:00.000Z' };
    expect(getFlightKey(nextDay)).toBe('FZ101@2025-09-02');
    expect(getFlightKey(nextDay)).not.toBe(getFlightKey(colombo));
  });
});
