import type { NotificationService, PermissionState } from '../types';

const isSupported = (): boolean => typeof window !== 'undefined' && 'Notification' in window;

const toPermissionState = (permission: NotificationPermission): PermissionState =>
  permission === 'default' ? 'undetermined' : permission;

const openListeners = new Set<(flightId: string) => void>();

export const notificationService: NotificationService = {
  supportsReminders: false,
  getPermission: async () =>
    isSupported() ? toPermissionState(Notification.permission) : 'unsupported',
  requestPermission: async () =>
    isSupported() ? toPermissionState(await Notification.requestPermission()) : 'unsupported',
  notify: async ({ flightId, title, body }) => {
    if (!isSupported() || Notification.permission !== 'granted') return;
    const notification = new Notification(title, { body, tag: `${flightId}-${title}` });
    notification.onclick = () => {
      window.focus();
      openListeners.forEach((listener) => listener(flightId));
      notification.close();
    };
  },
  replaceReminders: async () => undefined,
  onNotificationOpened: (listener) => {
    openListeners.add(listener);
    return () => openListeners.delete(listener);
  },
};
