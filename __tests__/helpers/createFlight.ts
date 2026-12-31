import type { Flight } from '@/features/flights/types';

export const createFlight = (overrides: Partial<Flight> = {}): Flight => ({
  id: 'FZ101',
  origin: 'DXB',
  destination: 'CMB',
  status: 'on_time',
  gate: 'B12',
  scheduledTime: '2025-09-01T08:30:00.000Z',
  ...overrides,
});
