import {
  matchesQuery,
  selectBoardFlights,
  sortForBoard,
} from '@/features/flights/utils/boardFlights';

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

describe('selectBoardFlights', () => {
  const base = { query: '', status: 'all', now: NOW } as const;

  it('splits departures and arrivals', () => {
    const departures = selectBoardFlights(flights, { ...base, direction: 'departures' });
    const arrivals = selectBoardFlights(flights, { ...base, direction: 'arrivals' });
    expect(departures).toEqual([colombo, male]);
    expect(arrivals).toEqual([fromKarachi]);
  });

  it('combines the status filter with the search', () => {
    const query = { ...base, direction: 'departures', status: 'delayed' } as const;
    expect(selectBoardFlights(flights, query)).toEqual([male]);
    expect(selectBoardFlights(flights, { ...query, query: 'colombo' })).toEqual([]);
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
