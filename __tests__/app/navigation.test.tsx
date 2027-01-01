import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { renderRouter } from 'expo-router/testing-library';
import * as ReactNative from 'react-native';

import { fetchFlights } from '@/features/flights/api/fetchFlights';
import { FlightsApiError } from '@/features/flights/api/flightsApiError';
import { useFlightsStore } from '@/features/flights/store/flightsStore';
import type { Flight } from '@/features/flights/types';
import { getFlightKey } from '@/features/flights/utils/boardFlights';
import {
  DEFAULT_PREFERENCES,
  usePreferencesStore,
} from '@/features/notifications/store/preferencesStore';
import { useSeatSelectionStore } from '@/features/seat-map/store/seatSelectionStore';
import { buildSeatMap } from '@/features/seat-map/utils/buildSeatMap';
import { useWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { AUTO_REFRESH_INTERVAL_MS } from '@/shared/config/constants';
import { useStorageStatusStore } from '@/shared/storage/storageStatus';
import { darkColors, lightColors } from '@/shared/theme/colors';

import { createFlight } from '../helpers/createFlight';

jest.mock('@/features/flights/api/fetchFlights');

const mockFetch = jest.mocked(fetchFlights);
const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

const colombo = createFlight({ scheduledTime: new Date(Date.now() + 7_200_000).toISOString() });
const karachi: Flight = { ...colombo, id: 'FZ111', destination: 'KHI', status: 'delayed' };
const arrival: Flight = { ...colombo, id: 'FZ112', origin: 'KHI', destination: 'DXB' };

const openApp = async (initialUrl = '/') => {
  await renderRouter('./src/app', { initialUrl });
};

const setWindowWidth = (width: number) => {
  const size = { width, height: 1024, scale: 2, fontScale: 1 };
  ReactNative.Dimensions.set({ window: size, screen: size });
};

const loadFlights = () => act(() => useFlightsStore.getState().refresh());

describe('app', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    setWindowWidth(390);
    await AsyncStorage.clear();
    mockFetch.mockReset().mockResolvedValue([colombo, karachi, arrival]);
    useFlightsStore.setState({
      flights: [colombo, karachi, arrival],
      lastUpdated: Date.now(),
      error: null,
      isRefreshing: false,
    });
    useWatchlistStore.setState({ watchedIds: [] });
    useSeatSelectionStore.setState({ seatIdByFlight: {} });
    usePreferencesStore.setState({ preferences: DEFAULT_PREFERENCES });
    useStorageStatusStore.setState({ writeFailed: {} });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('shows skeletons while loading and then the departures', async () => {
    let respond: (flights: Flight[]) => void = () => undefined;
    mockFetch.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    useFlightsStore.setState({ flights: [], lastUpdated: null });

    await openApp();
    expect(screen.getByTestId('flight-list-loading')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Filter: All' })).toBeOnTheScreen();

    await act(async () => respond([colombo, arrival]));
    expect(screen.getByRole('button', { name: 'Filter: All, 1 flight' })).toBeOnTheScreen();
    expect(screen.getByText('FZ101')).toBeOnTheScreen();
    expect(screen.queryByText('FZ112')).not.toBeOnTheScreen();
  });

  it.each([
    [767, 2],
    [768, 1],
  ])('at %ipx places two flights in %i row(s) and keeps the tabs working', async (width, rows) => {
    setWindowWidth(width);
    await openApp();
    const content = screen.getByTestId('flight-list').children.at(-1);
    expect(content).toHaveProperty('children.length', rows);

    await user.press(screen.getByRole('button', { name: /Alerts/ }));
    expect(screen.getByText('Notify me about')).toBeOnTheScreen();
  });

  it('switches to arrivals and searches the board', async () => {
    await openApp();
    await user.press(screen.getByRole('tab', { name: 'Arrivals' }));
    expect(screen.getByText('FZ112')).toBeOnTheScreen();

    await user.press(screen.getByRole('tab', { name: 'Departures' }));
    await user.type(screen.getByLabelText('Search flight no. or destination'), 'karachi');
    expect(screen.getByText('FZ111')).toBeOnTheScreen();
    expect(screen.queryByText('FZ101')).not.toBeOnTheScreen();

    await user.type(screen.getByLabelText('Search flight no. or destination'), 'zzz');
    expect(screen.getByText('No matching flights')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('FZ101')).toBeOnTheScreen();
  });

  it('refreshes automatically every 30 seconds', async () => {
    await openApp();
    await act(async () => undefined);
    mockFetch.mockClear();

    await act(() => jest.advanceTimersByTimeAsync(AUTO_REFRESH_INTERVAL_MS));
    expect(mockFetch).toHaveBeenCalledTimes(1);
    await act(() => jest.advanceTimersByTimeAsync(AUTO_REFRESH_INTERVAL_MS));
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('shows a retry when nothing could be loaded', async () => {
    mockFetch.mockRejectedValue(new FlightsApiError('http'));
    useFlightsStore.setState({ flights: [], lastUpdated: null });
    await openApp();
    await loadFlights();
    expect(screen.getByText("Couldn't load flights")).toBeOnTheScreen();

    mockFetch.mockResolvedValue([colombo]);
    await user.press(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.getByText('FZ101')).toBeOnTheScreen());
  });

  it('keeps the last known status and flags it when a refresh fails', async () => {
    mockFetch.mockRejectedValue(new FlightsApiError('offline'));
    await openApp();
    await loadFlights();
    expect(screen.getByText('FZ101')).toBeOnTheScreen();
    expect(screen.getByText(/Showing last known status/)).toBeOnTheScreen();
  });

  it('saves a flight from the board and lists it in My Flights', async () => {
    await openApp();
    await user.press(screen.getByRole('button', { name: 'Add FZ111 to My Flights' }));
    expect(useWatchlistStore.getState().watchedIds).toEqual([getFlightKey(karachi)]);

    await openApp('/my-flights');
    expect(screen.getByText('1 flight saved')).toBeOnTheScreen();
    expect(screen.getByText('FZ111')).toBeOnTheScreen();
  });

  it('explains an empty watch list', async () => {
    await openApp('/my-flights');
    expect(screen.getByText('No saved flights yet')).toBeOnTheScreen();
  });

  it.each(['/flight/FZ101', '/flight/fz101'])(
    'opens the flight from the deep link %s',
    async (url) => {
      await openApp(url);
      expect(screen.getByText('Bandaranaike International', { exact: false })).toBeOnTheScreen();
      expect(screen.getByText('Choose your seat')).toBeOnTheScreen();
      expect(screen.getByRole('button', { name: 'View Terminal 3 on the map' })).toBeOnTheScreen();
    },
  );

  it('handles a deep link to an unknown flight', async () => {
    await openApp('/flight/FZ999');
    expect(screen.getByText('Flight not found')).toBeOnTheScreen();
  });

  it('saves, changes and removes a seat', async () => {
    const [first, second] = buildSeatMap('FZ101').filter(({ isOccupied }) => !isOccupied);
    await openApp('/flight/FZ101');
    expect(screen.getByText('Not chosen')).toBeOnTheScreen();

    await user.press(screen.getByTestId(`seat-${first?.id}`));
    expect(screen.getByText(`Seat ${first?.id}`)).toBeOnTheScreen();
    expect(useSeatSelectionStore.getState().seatIdByFlight).toEqual({});
    await user.press(screen.getByRole('button', { name: 'Save' }));
    expect(useSeatSelectionStore.getState().seatIdByFlight).toEqual({
      [getFlightKey(colombo)]: first?.id,
    });
    expect(screen.queryByText('Not chosen')).not.toBeOnTheScreen();

    await user.press(screen.getByTestId(`seat-${second?.id}`));
    expect(screen.getByText(`Change ${first?.id} to ${second?.id}`)).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Save' }));
    expect(useSeatSelectionStore.getState().seatIdByFlight).toEqual({
      [getFlightKey(colombo)]: second?.id,
    });

    await user.press(screen.getByTestId(`seat-${second?.id}`));
    await user.press(screen.getByRole('button', { name: 'Remove' }));
    expect(useSeatSelectionStore.getState().seatIdByFlight).toEqual({});
    expect(screen.getByText('Not chosen')).toBeOnTheScreen();
  });

  it('keeps the saved seat when a new choice is cancelled', async () => {
    const [saved, other] = buildSeatMap('FZ101').filter(({ isOccupied }) => !isOccupied);
    useSeatSelectionStore.setState({
      seatIdByFlight: { [getFlightKey(colombo)]: saved?.id ?? '' },
    });
    await openApp('/flight/FZ101');

    await user.press(screen.getByTestId(`seat-${other?.id}`));
    await user.press(screen.getByRole('button', { name: 'Cancel selection' }));
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeOnTheScreen();
    expect(useSeatSelectionStore.getState().seatIdByFlight).toEqual({
      [getFlightKey(colombo)]: saved?.id,
    });
  });

  it('does not offer occupied seats', async () => {
    const taken = buildSeatMap('FZ101').find(({ isOccupied }) => isOccupied);
    await openApp('/flight/FZ101');
    await user.press(screen.getByTestId(`seat-${taken?.id}`));
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeOnTheScreen();
  });

  it.each(['cancelled', 'departed', 'landed'] as const)(
    'closes seat selection when %s',
    async (status) => {
      useFlightsStore.setState({ flights: [{ ...colombo, status }] });
      mockFetch.mockResolvedValue([{ ...colombo, status }]);
      await openApp('/flight/FZ101');

      expect(screen.getByText('Seat selection is closed')).toBeOnTheScreen();
      expect(screen.queryByText('Choose your seat')).not.toBeOnTheScreen();
      expect(screen.queryByText('Not chosen')).not.toBeOnTheScreen();
    },
  );

  it('closes an open seat choice when the flight is cancelled', async () => {
    const seat = buildSeatMap('FZ101').find(({ isOccupied }) => !isOccupied);
    await openApp('/flight/FZ101');
    await user.press(screen.getByTestId(`seat-${seat?.id}`));
    expect(screen.getByRole('button', { name: 'Save' })).toBeOnTheScreen();

    mockFetch.mockResolvedValue([{ ...colombo, status: 'cancelled' }]);
    await loadFlights();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeOnTheScreen();
    expect(screen.getByText('Seat selection is closed')).toBeOnTheScreen();
  });

  it.each([
    ['/flight/FZ101', 'Add to My Flights'],
    ['/', 'Add FZ101 to My Flights'],
  ])('reports on %s when My Flights cannot be saved', async (url, name) => {
    await openApp(url);
    await act(async () => undefined);
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));

    await user.press(screen.getByRole('button', { name }));
    expect(await screen.findByText(/could not be saved on this device/)).toBeOnTheScreen();
  });

  it('filters by status and shows how many flights match', async () => {
    await openApp();
    expect(screen.getByRole('button', { name: 'Filter: All, 2 flights' })).toBeSelected();
    await user.press(screen.getByRole('button', { name: 'Filter: Delayed, 1 flight' }));
    expect(screen.getByText('FZ111')).toBeOnTheScreen();
    expect(screen.queryByText('FZ101')).not.toBeOnTheScreen();
  });

  it.each([
    ['light', lightColors],
    ['dark', darkColors],
  ] as const)('follows the %s theme of the device', async (scheme, colors) => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);
    await openApp();
    expect(screen.getByText('FZ101')).toHaveStyle({ color: colors.text });
  });

  it('opens the airport map on the requested terminal', async () => {
    await openApp('/airport?terminal=T3');
    expect(screen.getByRole('tab', { name: 'Terminal 3' })).toBeSelected();
    expect(screen.getByText('FZ101')).toBeOnTheScreen();
  });

  it('asks for permission before turning notifications on', async () => {
    await openApp('/notifications');
    const toggle = await screen.findByRole('switch', { name: 'Flight notifications' });
    expect(toggle).not.toBeChecked();

    await fireEvent(toggle, 'valueChange', true);
    await waitFor(() => expect(usePreferencesStore.getState().preferences.enabled).toBe(true));
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Send a test notification' })).toBeOnTheScreen();
  });

  it('keeps notifications off and explains why when permission is denied', async () => {
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce({
      granted: false,
      status: 'denied',
    } as Awaited<ReturnType<typeof Notifications.requestPermissionsAsync>>);
    await openApp('/notifications');

    const toggle = await screen.findByRole('switch', { name: 'Flight notifications' });
    await fireEvent(toggle, 'valueChange', true);
    await waitFor(() => expect(screen.getByText(/Notifications are blocked/)).toBeOnTheScreen());
    expect(usePreferencesStore.getState().preferences.enabled).toBe(false);
  });
});
