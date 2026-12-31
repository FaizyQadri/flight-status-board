import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { FlightNotification, NotificationService, PermissionState } from '../types';

const CHANNEL_ID = 'flight-updates';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const ensureChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Flight updates',
    importance: Notifications.AndroidImportance.HIGH,
  });
};

const toPermissionState = (
  permission: Pick<Notifications.NotificationPermissionsStatus, 'granted' | 'status'>,
): PermissionState => {
  if (permission.granted) return 'granted';
  return permission.status === 'denied' ? 'denied' : 'undetermined';
};

const toContent = ({ flightId, title, body }: FlightNotification) => ({
  title,
  body,
  data: { flightId },
});

const getFlightId = (response: Notifications.NotificationResponse): string | null => {
  const flightId = response.notification.request.content.data?.flightId;
  return typeof flightId === 'string' ? flightId : null;
};

export const notificationService: NotificationService = {
  supportsReminders: true,
  getPermission: async () => toPermissionState(await Notifications.getPermissionsAsync()),
  requestPermission: async () => {
    await ensureChannel();
    return toPermissionState(await Notifications.requestPermissionsAsync());
  },
  notify: async (notification) => {
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      content: toContent(notification),
      trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
    });
  },
  replaceReminders: async (reminders) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (reminders.length === 0) return;

    await ensureChannel();
    await Promise.all(
      reminders.map((reminder) =>
        Notifications.scheduleNotificationAsync({
          identifier: `reminder-${reminder.flightId}`,
          content: toContent(reminder),
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: reminder.fireAt,
            channelId: CHANNEL_ID,
          },
        }),
      ),
    );
  },
  onNotificationOpened: (listener) => {
    const open = (response: Notifications.NotificationResponse) => {
      const flightId = getFlightId(response);
      if (!flightId) return;
      Notifications.clearLastNotificationResponse();
      listener(flightId);
    };

    const initialResponse = Notifications.getLastNotificationResponse();
    if (initialResponse) open(initialResponse);

    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  },
};
