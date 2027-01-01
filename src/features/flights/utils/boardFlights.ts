import { HOME_AIRPORT } from '@/shared/config/constants';
import { formatAirportDateKey, HOUR_MS } from '@/shared/utils/time';

import { findAirport } from '../data/airports';
import { FLIGHT_STATUSES, type BoardDirection, type Flight, type StatusFilter } from '../types';

export const getDirection = (flight: Flight): BoardDirection =>
  flight.destination === HOME_AIRPORT ? 'arrivals' : 'departures';

export const getEffectiveTime = (flight: Flight): string =>
  flight.estimatedTime ?? flight.scheduledTime;

/**
 * Identity of one dated flight instance, e.g. "FZ101@2026-03-10" in Dubai
 * local time. Saved flights and seats are keyed by this so they do not carry
 * over to the same flight number on the next day.
 */
export const getFlightKey = (flight: Flight): string =>
  `${flight.id}@${formatAirportDateKey(flight.scheduledTime)}`;

export const getFlightIdFromKey = (key: string): string => key.split('@')[0] ?? key;

/**
 * A departure whose (estimated) time has passed has left, whatever stale
 * status the source last reported. Arrivals keep their reported status.
 */
export const withDepartedStatus = (flight: Flight, now: number): Flight => {
  const isWaiting =
    flight.status === 'on_time' || flight.status === 'delayed' || flight.status === 'boarding';
  if (!isWaiting || getDirection(flight) !== 'departures') return flight;
  return Date.parse(getEffectiveTime(flight)) <= now ? { ...flight, status: 'departed' } : flight;
};

export const getRemoteAirportCode = (flight: Flight): string =>
  getDirection(flight) === 'arrivals' ? flight.origin : flight.destination;

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const getAirportTerms = (code: string): string[] => {
  const airport = findAirport(code);
  return airport ? [code, airport.city, airport.name] : [code];
};

export const matchesQuery = (flight: Flight, query: string): boolean => {
  const term = normalize(query);
  if (term.length === 0) return true;

  if (flight.id.toLowerCase().includes(term.replace(/\s/g, ''))) return true;

  const airportCodes =
    getDirection(flight) === 'arrivals'
      ? [flight.destination, flight.origin]
      : [flight.destination];
  return airportCodes.flatMap(getAirportTerms).some((value) => normalize(value).includes(term));
};

const getTime = (flight: Flight): number => Date.parse(flight.scheduledTime);

export const sortForBoard = (flights: readonly Flight[], now: number): Flight[] => {
  const isPast = (flight: Flight) => getTime(flight) < now - HOUR_MS;
  return [...flights].sort((first, second) => {
    const firstIsPast = isPast(first);
    if (firstIsPast !== isPast(second)) return firstIsPast ? 1 : -1;
    const difference = getTime(first) - getTime(second);
    return (firstIsPast ? -difference : difference) || first.id.localeCompare(second.id);
  });
};

interface BoardQuery {
  direction: BoardDirection;
  query: string;
  status: StatusFilter;
  now: number;
}

interface Board {
  flights: Flight[];
  counts: Record<StatusFilter, number>;
}

const countByStatus = (flights: readonly Flight[]): Record<StatusFilter, number> => {
  const counts = { all: flights.length } as Record<StatusFilter, number>;
  for (const status of FLIGHT_STATUSES) {
    counts[status] = flights.filter((flight) => flight.status === status).length;
  }
  return counts;
};

export const selectBoard = (
  flights: readonly Flight[],
  { direction, query, status, now }: BoardQuery,
): Board => {
  const matching = flights.filter(
    (flight) => getDirection(flight) === direction && matchesQuery(flight, query),
  );
  const visible =
    status === 'all' ? matching : matching.filter((flight) => flight.status === status);
  return { flights: sortForBoard(visible, now), counts: countByStatus(matching) };
};
