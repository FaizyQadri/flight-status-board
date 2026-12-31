import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { PermissionNotice } from '@/features/notifications/components/PermissionNotice';
import { PreferenceSwitch } from '@/features/notifications/components/PreferenceSwitch';
import { useNotificationPermission } from '@/features/notifications/hooks/useNotificationPermission';
import { notificationService } from '@/features/notifications/services/notificationService';
import { usePreferencesStore } from '@/features/notifications/store/preferencesStore';
import {
  REMINDER_LEAD_OPTIONS,
  type AlertType,
  type ReminderLeadMinutes,
} from '@/features/notifications/types';
import { useWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { AppText } from '@/shared/components/AppText';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Notice } from '@/shared/components/Notice';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { Skeleton } from '@/shared/components/Skeleton';
import { StateView } from '@/shared/components/StateView';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';
import { useHasWriteFailed, useHydrationStatus } from '@/shared/storage/storageStatus';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

const ALERT_OPTIONS: readonly { type: AlertType; label: string; description: string }[] = [
  { type: 'delayed', label: 'Delays', description: 'When a flight is running late' },
  { type: 'cancelled', label: 'Cancellations', description: 'When a flight is cancelled' },
  { type: 'boarding', label: 'Boarding', description: 'When boarding starts' },
  { type: 'gate_change', label: 'Gate changes', description: 'When a flight moves gate' },
  { type: 'landed', label: 'Landings', description: 'When a flight has landed' },
];

const formatLead = (minutes: ReminderLeadMinutes): string => {
  if (minutes === 0) return 'Off';
  return minutes < 60 ? `${minutes}m` : `${minutes / 60}h`;
};

const REMINDER_OPTIONS = REMINDER_LEAD_OPTIONS.map((value) => ({
  value,
  label: formatLead(value),
}));

const TEST_MESSAGES = {
  sent: 'Test notification sent.',
  failed: 'The test notification could not be sent. Please try again.',
} as const;

export default function NotificationsScreen() {
  const theme = useTheme();
  const hydration = useHydrationStatus(STORAGE_KEYS.notificationPreferences);
  const hasWriteFailed = useHasWriteFailed(STORAGE_KEYS.notificationPreferences);
  const { preferences, setEnabled, setAlert, setReminderLead } = usePreferencesStore();
  const watchedCount = useWatchlistStore((state) => state.watchedIds.length);
  const { permission, check, request } = useNotificationPermission();
  const [testResult, setTestResult] = useState<keyof typeof TEST_MESSAGES | null>(null);

  const isActive = preferences.enabled && permission === 'granted';

  const handleEnabledChange = async (enabled: boolean) => {
    if (!enabled) {
      setEnabled(false);
      return;
    }
    const result = permission === 'granted' ? permission : await request();
    setEnabled(result === 'granted');
  };

  const sendTest = async () => {
    try {
      await notificationService.notify({
        flightId: 'FZ101',
        title: 'Notifications are on',
        body: 'We will let you know when your saved flights change.',
      });
      setTestResult('sent');
    } catch {
      setTestResult('failed');
    }
  };

  const renderContent = () => {
    if (hydration === 'error') {
      return (
        <StateView
          icon="error"
          title="Couldn't read your preferences"
          message="Your settings are stored on this device but could not be opened."
          actionLabel="Try again"
          onAction={() => void usePreferencesStore.persist.rehydrate()}
        />
      );
    }
    if (hydration === 'pending' || permission === 'loading') {
      return (
        <Card testID="preferences-loading">
          <Skeleton width="100%" height={48} />
          <Skeleton width="100%" height={48} />
          <Skeleton width="100%" height={48} />
        </Card>
      );
    }
    return (
      <>
        {hasWriteFailed && (
          <Notice icon="error" message="Your latest change could not be saved on this device." />
        )}
        <PermissionNotice
          permission={permission}
          isEnabled={preferences.enabled}
          onRetry={() => void check()}
          onRequest={() => void request()}
        />
        <Card>
          <PreferenceSwitch
            label="Flight notifications"
            description={
              watchedCount === 0
                ? 'Save a flight to My Flights to receive updates'
                : 'Updates for the flights in My Flights'
            }
            value={isActive}
            disabled={permission === 'unsupported'}
            onChange={(enabled) => void handleEnabledChange(enabled)}
          />
        </Card>
        <Card>
          <AppText variant="heading" accessibilityRole="header">
            Notify me about
          </AppText>
          {ALERT_OPTIONS.map(({ type, label, description }) => (
            <PreferenceSwitch
              key={type}
              label={label}
              description={description}
              value={preferences.alerts[type]}
              disabled={!isActive}
              onChange={(enabled) => setAlert(type, enabled)}
            />
          ))}
          <AppText variant="caption" color={theme.textMuted}>
            Status alerts are sent while the app is running.
          </AppText>
        </Card>
        {notificationService.supportsReminders && (
          <Card
            pointerEvents={isActive ? 'auto' : 'none'}
            aria-disabled={!isActive}
            style={!isActive && styles.disabled}
          >
            <View>
              <AppText variant="heading" accessibilityRole="header">
                Flight reminder
              </AppText>
              <AppText variant="caption" color={theme.textMuted}>
                Before the scheduled time, even if the app is closed
              </AppText>
            </View>
            <SegmentedControl
              label="Reminder time"
              options={REMINDER_OPTIONS}
              value={preferences.reminderLeadMinutes}
              onChange={setReminderLead}
            />
          </Card>
        )}
        {isActive && (
          <Button
            label="Send a test notification"
            variant="secondary"
            icon="bell"
            onPress={() => void sendTest()}
          />
        )}
        {testResult && (
          <AppText variant="caption" color={theme.textMuted} style={styles.centered}>
            {TEST_MESSAGES[testResult]}
          </AppText>
        )}
      </>
    );
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Notifications" subtitle="Choose what you hear about" />
      <ScrollView contentContainerStyle={styles.content}>{renderContent()}</ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  disabled: { opacity: 0.5 },
  centered: { textAlign: 'center' },
});
