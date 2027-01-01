export const FLIGHT_STATUSES = [
  'on_time',
  'delayed',
  'cancelled',
  'boarding',
  'departed',
  'landed',
] as const;

export type FlightStatus = (typeof FLIGHT_STATUSES)[number];

export interface Flight {
  id: string;
  origin: string;
  destination: string;
  status: FlightStatus;
  gate: string;
  scheduledTime: string;
  /** Revised departure/arrival time, present once a delay is known. */
  estimatedTime?: string;
}

export type BoardDirection = 'departures' | 'arrivals';

export type StatusFilter = FlightStatus | 'all';
