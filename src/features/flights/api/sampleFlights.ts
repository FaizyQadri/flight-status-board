import { getNetworkStateAsync } from 'expo-network';

import sampleData from '../data/sample.json';
import type { Flight } from '../types';
import { parseFlights } from '../utils/parseFlights';
import { simulateFlight } from '../utils/simulateFlights';
import { FlightsApiError } from './flightsApiError';

const SIMULATED_LATENCY_MS = 700;

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export const fetchSampleFlights = async (): Promise<Flight[]> => {
  const [network] = await Promise.all([getNetworkStateAsync(), wait(SIMULATED_LATENCY_MS)]);
  if (network.isConnected === false) throw new FlightsApiError('offline');

  const flights = parseFlights(sampleData);
  if (!flights) throw new FlightsApiError('invalid_response');

  const now = Date.now();
  return flights.map((flight) => simulateFlight(flight, now));
};
