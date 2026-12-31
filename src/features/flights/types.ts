export const FLIGHT_STATUSES = ['on_time', 'delayed', 'cancelled', 'boarding', 'landed'] as const;

export type FlightStatus = (typeof FLIGHT_STATUSES)[number];

export interface Flight {
  id: string;
  origin: string;
  destination: string;
  status: FlightStatus;
  gate: string;
  scheduledTime: string;
}

export type BoardDirection = 'departures' | 'arrivals';

export type StatusFilter = FlightStatus | 'all';
