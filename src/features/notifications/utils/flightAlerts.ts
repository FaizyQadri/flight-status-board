import { getAirportCity } from '@/features/flights/data/airports';
import type { Flight } from '@/features/flights/types';
import {
  getDirection,
  getEffectiveTime,
  getFlightKey,
  getRemoteAirportCode,
} from '@/features/flights/utils/boardFlights';
import { formatAirportTime, MINUTE_MS } from '@/shared/utils/time';

import type {
  AlertType,
  FlightNotification,
  FlightReminder,
  NotificationPreferences,
} from '../types';

const describeRoute = (flight: Flight): string => {
  const city = getAirportCity(getRemoteAirportCode(flight));
  return getDirection(flight) === 'arrivals' ? `from ${city}` : `to ${city}`;
};

const describeGate = (flight: Flight): string => (flight.gate ? ` at gate ${flight.gate}` : '');

const buildAlert = (type: AlertType, flight: Flight): FlightNotification => {
  const route = describeRoute(flight);
  const time = formatAirportTime(flight.scheduledTime);
  const content: Record<AlertType, Omit<FlightNotification, 'flightId'>> = {
    delayed: {
      title: `${flight.id} is delayed`,
      body: flight.estimatedTime
        ? `Your ${time} flight ${route} is running late. New estimated time ${formatAirportTime(flight.estimatedTime)}.`
        : `Your ${time} flight ${route} is running late.`,
    },
    cancelled: {
      title: `${flight.id} is cancelled`,
      body: `Your ${time} flight ${route} has been cancelled.`,
    },
    boarding: {
      title: `${flight.id} is boarding`,
      body: `Your flight ${route} is boarding now${describeGate(flight)}.`,
    },
    landed: { title: `${flight.id} has landed`, body: `The flight ${route} has landed.` },
    gate_change: {
      title: `${flight.id} gate changed`,
      body: `Your ${time} flight ${route} is now${describeGate(flight)}.`,
    },
  };
  return { flightId: flight.id, ...content[type] };
};

const getChangeTypes = (previous: Flight, current: Flight): AlertType[] => {
  const types: AlertType[] = [];
  const hasStatusChanged = previous.status !== current.status;
  const isDelayAlreadyKnown = current.status === 'delayed' && previous.status !== 'on_time';
  if (
    hasStatusChanged &&
    !isDelayAlreadyKnown &&
    current.status !== 'on_time' &&
    current.status !== 'departed'
  ) {
    types.push(current.status);
  }
  if (previous.gate !== current.gate && current.gate) types.push('gate_change');
  return types;
};

interface AlertInput {
  previous: readonly Flight[];
  current: readonly Flight[];
  watchedIds: readonly string[];
  preferences: NotificationPreferences;
}

export const getFlightAlerts = ({
  previous,
  current,
  watchedIds,
  preferences,
}: AlertInput): FlightNotification[] => {
  if (!preferences.enabled) return [];
  const previousById = new Map(previous.map((flight) => [flight.id, flight]));

  return current.flatMap((flight) => {
    const before = previousById.get(flight.id);
    const isSameDeparture = before?.scheduledTime === flight.scheduledTime;
    if (!before || !isSameDeparture || !watchedIds.includes(getFlightKey(flight))) return [];

    return getChangeTypes(before, flight)
      .filter((type) => preferences.alerts[type])
      .map((type) => buildAlert(type, flight));
  });
};

interface ReminderInput {
  flights: readonly Flight[];
  watchedIds: readonly string[];
  preferences: NotificationPreferences;
  now: number;
}

export const getFlightReminders = ({
  flights,
  watchedIds,
  preferences,
  now,
}: ReminderInput): FlightReminder[] => {
  const leadMinutes = preferences.reminderLeadMinutes;
  if (!preferences.enabled || leadMinutes === 0) return [];

  return flights.flatMap((flight) => {
    // Reminders follow the estimated time once a delay is known, so a
    // delayed flight does not remind against its original departure.
    const effectiveTime = getEffectiveTime(flight);
    const fireAt = Date.parse(effectiveTime) - leadMinutes * MINUTE_MS;
    const isInactive =
      flight.status === 'cancelled' || flight.status === 'departed' || flight.status === 'landed';
    if (isInactive || fireAt <= now || !watchedIds.includes(getFlightKey(flight))) return [];

    const verb = getDirection(flight) === 'arrivals' ? 'arrives' : 'departs';
    const timeLabel = flight.estimatedTime ? 'Estimated for' : 'Scheduled for';
    return [
      {
        flightId: flight.id,
        fireAt,
        title: `${flight.id} ${verb} in ${leadMinutes} minutes`,
        body: `${timeLabel} ${formatAirportTime(effectiveTime)} ${describeRoute(flight)}${describeGate(flight)}.`,
      },
    ];
  });
};
