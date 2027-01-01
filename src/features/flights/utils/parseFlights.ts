import { FLIGHT_STATUSES, type Flight, type FlightStatus } from '../types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isFlightStatus = (value: unknown): value is FlightStatus =>
  FLIGHT_STATUSES.some((status) => status === value);

const parseFlight = (value: unknown): Flight | null => {
  if (!isRecord(value)) return null;
  const { id, origin, destination, status, gate, scheduledTime, estimatedTime } = value;

  if (!isNonEmptyString(id) || !isNonEmptyString(origin) || !isNonEmptyString(destination)) {
    return null;
  }
  if (!isFlightStatus(status)) return null;
  if (!isNonEmptyString(scheduledTime) || Number.isNaN(Date.parse(scheduledTime))) return null;

  return {
    id: id.trim().toUpperCase(),
    origin: origin.trim().toUpperCase(),
    destination: destination.trim().toUpperCase(),
    status,
    gate: isNonEmptyString(gate) ? gate.trim().toUpperCase() : '',
    scheduledTime: new Date(scheduledTime).toISOString(),
    ...(isNonEmptyString(estimatedTime) && !Number.isNaN(Date.parse(estimatedTime))
      ? { estimatedTime: new Date(estimatedTime).toISOString() }
      : undefined),
  };
};

export const parseFlights = (payload: unknown): Flight[] | null => {
  if (!Array.isArray(payload)) return null;

  const flightsById = new Map<string, Flight>();
  for (const entry of payload) {
    const flight = parseFlight(entry);
    if (flight && !flightsById.has(flight.id)) flightsById.set(flight.id, flight);
  }

  const hasOnlyInvalidEntries = payload.length > 0 && flightsById.size === 0;
  return hasOnlyInvalidEntries ? null : [...flightsById.values()];
};
