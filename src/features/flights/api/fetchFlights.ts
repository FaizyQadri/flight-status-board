import { env } from '@/shared/config/env';

import type { Flight } from '../types';
import { fetchRemoteFlights } from './remoteFlights';
import { fetchSampleFlights } from './sampleFlights';

export const fetchFlights = (): Promise<Flight[]> =>
  env.flightsApiUrl ? fetchRemoteFlights(env.flightsApiUrl) : fetchSampleFlights();
