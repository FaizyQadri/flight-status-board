import { REQUEST_TIMEOUT_MS } from '@/shared/config/constants';

import type { Flight } from '../types';
import { parseFlights } from '../utils/parseFlights';
import { FlightsApiError } from './flightsApiError';

const requestJson = async (url: string, signal: AbortSignal): Promise<unknown> => {
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal });
  if (!response.ok) throw new FlightsApiError('http');

  const body = await response.text();
  try {
    return JSON.parse(body);
  } catch {
    throw new FlightsApiError('invalid_response');
  }
};

export const fetchRemoteFlights = async (url: string): Promise<Flight[]> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const flights = parseFlights(await requestJson(url, controller.signal));
    if (!flights) throw new FlightsApiError('invalid_response');
    return flights;
  } catch (error) {
    if (error instanceof FlightsApiError) throw error;
    throw new FlightsApiError(controller.signal.aborted ? 'timeout' : 'offline');
  } finally {
    clearTimeout(timeout);
  }
};
