import type { FlightStatus } from '../types';

export const STATUS_LABELS: Record<FlightStatus, string> = {
  on_time: 'On time',
  delayed: 'Delayed',
  cancelled: 'Cancelled',
  boarding: 'Boarding',
  landed: 'Landed',
};
