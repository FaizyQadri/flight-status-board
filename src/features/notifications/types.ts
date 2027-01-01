import type { FlightStatus } from '@/features/flights/types';

export const REMINDER_LEAD_OPTIONS = [0, 30, 60, 120] as const;

export type ReminderLeadMinutes = (typeof REMINDER_LEAD_OPTIONS)[number];

export type AlertType = Exclude<FlightStatus, 'on_time' | 'departed'> | 'gate_change';

export interface NotificationPreferences {
  enabled: boolean;
  alerts: Record<AlertType, boolean>;
  reminderLeadMinutes: ReminderLeadMinutes;
}

export type PermissionState = 'granted' | 'denied' | 'undetermined' | 'unsupported';

export interface FlightNotification {
  flightId: string;
  title: string;
  body: string;
}

export interface FlightReminder extends FlightNotification {
  fireAt: number;
}

export interface NotificationService {
  supportsReminders: boolean;
  getPermission: () => Promise<PermissionState>;
  requestPermission: () => Promise<PermissionState>;
  notify: (notification: FlightNotification) => Promise<void>;
  replaceReminders: (reminders: readonly FlightReminder[]) => Promise<void>;
  onNotificationOpened: (listener: (flightId: string) => void) => () => void;
}
