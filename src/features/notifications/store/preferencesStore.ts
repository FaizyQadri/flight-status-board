import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage, reportHydration } from '@/shared/storage/persistStorage';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';

import {
  REMINDER_LEAD_OPTIONS,
  type AlertType,
  type NotificationPreferences,
  type ReminderLeadMinutes,
} from '../types';

export interface PreferencesState {
  preferences: NotificationPreferences;
  setEnabled: (enabled: boolean) => void;
  setAlert: (type: AlertType, enabled: boolean) => void;
  setReminderLead: (minutes: ReminderLeadMinutes) => void;
}

type PersistedPreferences = Pick<PreferencesState, 'preferences'>;

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  enabled: false,
  alerts: { delayed: true, cancelled: true, boarding: true, landed: false, gate_change: true },
  reminderLeadMinutes: 60,
};

const readBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const readPreferences = (persisted: unknown): NotificationPreferences => {
  const stored = (persisted as Partial<PersistedPreferences> | null | undefined)?.preferences;
  const defaults = DEFAULT_PREFERENCES;
  return {
    enabled: readBoolean(stored?.enabled, defaults.enabled),
    alerts: {
      delayed: readBoolean(stored?.alerts?.delayed, defaults.alerts.delayed),
      cancelled: readBoolean(stored?.alerts?.cancelled, defaults.alerts.cancelled),
      boarding: readBoolean(stored?.alerts?.boarding, defaults.alerts.boarding),
      landed: readBoolean(stored?.alerts?.landed, defaults.alerts.landed),
      gate_change: readBoolean(stored?.alerts?.gate_change, defaults.alerts.gate_change),
    },
    reminderLeadMinutes:
      REMINDER_LEAD_OPTIONS.find((option) => option === stored?.reminderLeadMinutes) ??
      defaults.reminderLeadMinutes,
  };
};

export const createPreferencesStore = () =>
  create<PreferencesState>()(
    persist<PreferencesState, [], [], PersistedPreferences>(
      (set) => {
        const update = (changes: Partial<NotificationPreferences>) =>
          set((state) => ({ preferences: { ...state.preferences, ...changes } }));

        return {
          preferences: DEFAULT_PREFERENCES,
          setEnabled: (enabled) => update({ enabled }),
          setAlert: (type, enabled) =>
            set(({ preferences }) => ({
              preferences: { ...preferences, alerts: { ...preferences.alerts, [type]: enabled } },
            })),
          setReminderLead: (reminderLeadMinutes) => update({ reminderLeadMinutes }),
        };
      },
      {
        name: STORAGE_KEYS.notificationPreferences,
        version: 1,
        storage: createJSONStorage<PersistedPreferences>(() => persistStorage),
        partialize: ({ preferences }) => ({ preferences }),
        merge: (persisted, current) => ({ ...current, preferences: readPreferences(persisted) }),
        onRehydrateStorage: reportHydration(STORAGE_KEYS.notificationPreferences),
      },
    ),
  );

export const usePreferencesStore = createPreferencesStore();
