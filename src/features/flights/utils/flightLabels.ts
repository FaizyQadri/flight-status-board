import { formatAirportTime, formatRelativeToNow } from '@/shared/utils/time';

import { getAirportCity } from '../data/airports';
import type { Flight, FlightStatus } from '../types';
import { getDirection } from './boardFlights';

export const STATUS_LABELS: Record<FlightStatus, string> = {
  on_time: 'On time',
  delayed: 'Delayed',
  cancelled: 'Cancelled',
  boarding: 'Boarding',
  landed: 'Landed',
};

export const getFlightAccessibilityLabel = (flight: Flight): string =>
  [
    `Flight ${flight.id}`,
    `${getAirportCity(flight.origin)} to ${getAirportCity(flight.destination)}`,
    STATUS_LABELS[flight.status],
    `scheduled ${formatAirportTime(flight.scheduledTime)}`,
    flight.gate ? `gate ${flight.gate}` : 'gate to be announced',
  ].join(', ');

export const getStatusAdvice = ({ status, gate }: Flight): string | null => {
  const advice: Record<FlightStatus, string | null> = {
    on_time: null,
    delayed: 'This flight is running late. Check the gate again before you go.',
    cancelled: 'This flight will not operate. Contact the airline about your options.',
    boarding: gate ? `Boarding now at gate ${gate}.` : 'Boarding now.',
    landed: null,
  };
  return advice[status];
};

export const getScheduleNote = (flight: Flight, now: number): string => {
  const isPast = new Date(flight.scheduledTime).getTime() < now;
  const direction = getDirection(flight) === 'arrivals' ? 'Arrival' : 'Departure';
  const subject = isPast || flight.status === 'cancelled' ? 'Scheduled' : direction;
  return `${subject} ${formatRelativeToNow(flight.scheduledTime, now)}`;
};
