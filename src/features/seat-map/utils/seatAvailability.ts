import type { FlightStatus } from '@/features/flights/types';

const CLOSED_REASONS: Partial<Record<FlightStatus, string>> = {
  cancelled: 'This flight is cancelled, so seats can no longer be chosen.',
  departed: 'This flight has departed, so seats can no longer be chosen.',
  landed: 'This flight has landed, so seats can no longer be chosen.',
};

export const getSeatsClosedReason = (status: FlightStatus): string | null =>
  CLOSED_REASONS[status] ?? null;
