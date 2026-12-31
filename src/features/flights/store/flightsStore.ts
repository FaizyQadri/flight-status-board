import { create } from 'zustand';

import { STALE_AFTER_MS } from '@/shared/config/constants';

import { fetchFlights } from '../api/fetchFlights';
import { getErrorMessage } from '../api/flightsApiError';
import type { Flight } from '../types';
import { readFlightsCache, writeFlightsCache } from './flightsCache';

export interface FlightsState {
  flights: Flight[];
  lastUpdated: number | null;
  isRefreshing: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const createFlightsStore = () => {
  let initialization: Promise<void> | null = null;
  let activeRefresh: Promise<void> | null = null;

  return create<FlightsState>()((set, get) => {
    const runRefresh = async (): Promise<void> => {
      set({ isRefreshing: true });
      try {
        const flights = await fetchFlights();
        const lastUpdated = Date.now();
        set({ flights, lastUpdated, error: null, isRefreshing: false });
        await writeFlightsCache({ flights, lastUpdated });
      } catch (error) {
        set({ error: getErrorMessage(error), isRefreshing: false });
      }
    };

    const runInitialization = async (): Promise<void> => {
      const snapshot = await readFlightsCache();
      if (snapshot && get().lastUpdated === null) set(snapshot);
      await get().refresh();
    };

    return {
      flights: [],
      lastUpdated: null,
      isRefreshing: false,
      error: null,
      initialize: () => {
        initialization ??= runInitialization();
        return initialization;
      },
      refresh: () => {
        activeRefresh ??= runRefresh().finally(() => {
          activeRefresh = null;
        });
        return activeRefresh;
      },
    };
  });
};

export const useFlightsStore = createFlightsStore();

export type FlightsView = 'loading' | 'error' | 'ready';

export const selectFlightsView = (state: FlightsState): FlightsView => {
  if (state.lastUpdated !== null) return 'ready';
  return state.error !== null && !state.isRefreshing ? 'error' : 'loading';
};

export const selectIsStale = (state: FlightsState, now: number): boolean => {
  if (state.lastUpdated === null) return false;
  if (state.error !== null) return true;
  return !state.isRefreshing && now - state.lastUpdated > STALE_AFTER_MS;
};
