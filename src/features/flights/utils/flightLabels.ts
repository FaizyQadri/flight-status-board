import { formatAirportTime, formatRelativeToNow } from '@/shared/utils/time';

import { getAirportCity } from '../data/airports';
import type { Flight, FlightStatus } from '../types';
import { getDirection, getEffectiveTime } from './boardFlights';

export const STATUS_LABELS: Record<FlightStatus, string> = {
  on_time: 'On time',
  delayed: 'Delayed',
  cancelled: 'Cancelled',
  boarding: 'Boarding',
  departed: 'Departed',
  landed: 'Landed',
};

export const getFlightAccessibilityLabel = (flight: Flight): string =>
  [
    `Flight ${flight.id}`,
    `${getAirportCity(flight.origin)} to ${getAirportCity(flight.destination)}`,
    STATUS_LABELS[flight.status],
    `scheduled ${formatAirportTime(flight.scheduledTime)}`,
    ...(flight.estimatedTime && flight.status === 'delayed'
      ? [`estimated ${formatAirportTime(flight.estimatedTime)}`]
      : []),
    flight.gate ? `gate ${flight.gate}` : 'gate to be announced',
  ].join(', ');

export const getStatusAdvice = ({ status, gate }: Flight): string | null => {
  const advice: Record<FlightStatus, string | null> = {
    on_time: null,
    delayed: 'This flight is running late. Check the gate again before you go.',
    cancelled: 'This flight will not operate. Contact the airline about your options.',
    boarding: gate ? `Boarding now at gate ${gate}.` : 'Boarding now.',
    departed: 'This flight has departed. Contact the airline about your options.',
    landed: null,
  };
  return advice[status];
};

export const getScheduleNote = (flight: Flight, now: number): string => {
  const direction = getDirection(flight) === 'arrivals' ? 'Arrival' : 'Departure';
  if (flight.status === 'departed') {
    return `Departed ${formatRelativeToNow(getEffectiveTime(flight), now)}`;
  }
  if (flight.status === 'delayed' && flight.estimatedTime) {
    return `Estimated ${direction.toLowerCase()} ${formatAirportTime(flight.estimatedTime)} (${formatRelativeToNow(flight.estimatedTime, now)})`;
  }
  const isPast = new Date(flight.scheduledTime).getTime() < now;
  const subject = isPast || flight.status === 'cancelled' ? 'Scheduled' : direction;
  return `${subject} ${formatRelativeToNow(flight.scheduledTime, now)}`;
};
