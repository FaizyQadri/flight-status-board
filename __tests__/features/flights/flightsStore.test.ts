import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchFlights } from '@/features/flights/api/fetchFlights';
import { FlightsApiError } from '@/features/flights/api/flightsApiError';
import {
  createFlightsStore,
  selectFlightsView,
  selectIsStale,
} from '@/features/flights/store/flightsStore';
import { STALE_AFTER_MS } from '@/shared/config/constants';

import { createFlight } from '../../helpers/createFlight';

jest.mock('@/features/flights/api/fetchFlights');

const mockFetch = jest.mocked(fetchFlights);
const flights = [createFlight({ scheduledTime: new Date(Date.now() + 7_200_000).toISOString() })];

describe('flightsStore', () => {
  beforeEach(async () => {
    mockFetch.mockReset();
    await AsyncStorage.clear();
  });

  it('moves from loading to ready', async () => {
    mockFetch.mockResolvedValue(flights);
    const store = createFlightsStore();
    expect(selectFlightsView(store.getState())).toBe('loading');

    await store.getState().initialize();

    expect(selectFlightsView(store.getState())).toBe('ready');
    expect(store.getState().flights).toEqual(flights);
  });

  it('shows an error when the first load fails and recovers on retry', async () => {
    mockFetch.mockRejectedValueOnce(new FlightsApiError('http')).mockResolvedValueOnce(flights);
    const store = createFlightsStore();

    await store.getState().initialize();
    expect(selectFlightsView(store.getState())).toBe('error');
    expect(store.getState().error).toMatch(/unavailable/);

    await store.getState().refresh();
    expect(selectFlightsView(store.getState())).toBe('ready');
    expect(store.getState().error).toBeNull();
  });

  it('serves the cached flights as stale when the next launch is offline', async () => {
    mockFetch.mockResolvedValueOnce(flights);
    await createFlightsStore().getState().initialize();

    mockFetch.mockRejectedValueOnce(new FlightsApiError('offline'));
    const nextLaunch = createFlightsStore();
    await nextLaunch.getState().initialize();

    const state = nextLaunch.getState();
    expect(selectFlightsView(state)).toBe('ready');
    expect(state.flights).toEqual(flights);
    expect(selectIsStale(state, Date.now())).toBe(true);
  });

  it('marks data as stale once it is too old', async () => {
    mockFetch.mockResolvedValue(flights);
    const store = createFlightsStore();
    await store.getState().refresh();

    const now = store.getState().lastUpdated ?? 0;
    expect(selectIsStale(store.getState(), now)).toBe(false);
    expect(selectIsStale(store.getState(), now + STALE_AFTER_MS + 1)).toBe(true);
  });

  it('shares one request between overlapping refreshes', async () => {
    mockFetch.mockResolvedValue(flights);
    const { refresh } = createFlightsStore().getState();
    await Promise.all([refresh(), refresh(), refresh()]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('ignores a corrupted cache', async () => {
    await AsyncStorage.setItem('flightapp:flights-cache', '{oops');
    mockFetch.mockRejectedValue(new FlightsApiError('offline'));
    const store = createFlightsStore();
    await store.getState().initialize();
    expect(selectFlightsView(store.getState())).toBe('error');
  });
});
