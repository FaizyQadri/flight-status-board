import { router } from 'expo-router';
import { useEffect } from 'react';

import { useFlightsStore } from '@/features/flights/store/flightsStore';
import { useWatchlistStore } from '@/features/watchlist/store/watchlistStore';

import { notificationService } from '../services/notificationService';
import { usePreferencesStore } from '../store/preferencesStore';
import { getFlightAlerts, getFlightReminders } from '../utils/flightAlerts';

const createReminderSync = () => {
  let lastPlan: string | null = null;
  let queue: Promise<void> = Promise.resolve();

  return () => {
    const { flights, lastUpdated } = useFlightsStore.getState();
    if (lastUpdated === null) return;

    const reminders = getFlightReminders({
      flights,
      watchedIds: useWatchlistStore.getState().watchedIds,
      preferences: usePreferencesStore.getState().preferences,
      now: Date.now(),
    });
    const plan = JSON.stringify(reminders);
    if (plan === lastPlan) return;

    lastPlan = plan;
    queue = queue
      .then(() => notificationService.replaceReminders(reminders))
      .catch(() => {
        lastPlan = null;
      });
  };
};

const areStoresHydrated = (): boolean =>
  useWatchlistStore.persist.hasHydrated() && usePreferencesStore.persist.hasHydrated();

export const useFlightNotifications = (): void => {
  useEffect(() => {
    const syncReminders = createReminderSync();
    const syncWhenHydrated = () => {
      if (areStoresHydrated()) syncReminders();
    };

    const unsubscribers = [
      useFlightsStore.subscribe((state, previous) => {
        if (state.flights === previous.flights) return;
        if (previous.lastUpdated !== null) {
          getFlightAlerts({
            previous: previous.flights,
            current: state.flights,
            watchedIds: useWatchlistStore.getState().watchedIds,
            preferences: usePreferencesStore.getState().preferences,
          }).forEach((alert) => {
            notificationService.notify(alert).catch(() => undefined);
          });
        }
        syncWhenHydrated();
      }),
      useWatchlistStore.subscribe(syncWhenHydrated),
      usePreferencesStore.subscribe(syncWhenHydrated),
      useWatchlistStore.persist.onFinishHydration(syncWhenHydrated),
      usePreferencesStore.persist.onFinishHydration(syncWhenHydrated),
      notificationService.onNotificationOpened((flightId) =>
        router.push({ pathname: '/flight/[flightNo]', params: { flightNo: flightId } }),
      ),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);
};
