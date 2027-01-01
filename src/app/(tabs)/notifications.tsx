import { AlertPreferencesCard } from '@/features/notifications/components/AlertPreferencesCard';
import { PermissionNotice } from '@/features/notifications/components/PermissionNotice';
import { PreferenceSwitch } from '@/features/notifications/components/PreferenceSwitch';
import { ReminderCard } from '@/features/notifications/components/ReminderCard';
import { TestNotificationButton } from '@/features/notifications/components/TestNotificationButton';
import { useNotificationPermission } from '@/features/notifications/hooks/useNotificationPermission';
import { notificationService } from '@/features/notifications/services/notificationService';
import { usePreferencesStore } from '@/features/notifications/store/preferencesStore';
import { useWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { Card } from '@/shared/components/Card';
import { SaveFailedNotice } from '@/shared/components/SaveFailedNotice';
import { Screen } from '@/shared/components/Screen';
import { Skeleton } from '@/shared/components/Skeleton';
import { StateView } from '@/shared/components/StateView';
import { NARROW_CONTENT_WIDTH } from '@/shared/config/constants';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';
import { useHydrationStatus } from '@/shared/storage/storageStatus';

export default function NotificationsScreen() {
  const hydration = useHydrationStatus(STORAGE_KEYS.notificationPreferences);
  const isEnabled = usePreferencesStore((state) => state.preferences.enabled);
  const setEnabled = usePreferencesStore((state) => state.setEnabled);
  const hasWatchedFlights = useWatchlistStore((state) => state.watchedIds.length > 0);
  const { permission, check, request } = useNotificationPermission();

  const isActive = isEnabled && permission === 'granted';

  const handleEnabledChange = async (enabled: boolean) => {
    if (!enabled) {
      setEnabled(false);
      return;
    }
    const result = permission === 'granted' ? permission : await request();
    setEnabled(result === 'granted');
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
        <SaveFailedNotice storageKeys={[STORAGE_KEYS.notificationPreferences]} />
        <PermissionNotice
          permission={permission}
          isEnabled={isEnabled}
          onRetry={() => void check()}
          onRequest={() => void request()}
        />
        <Card>
          <PreferenceSwitch
            label="Flight notifications"
            description={
              hasWatchedFlights
                ? 'Updates for the flights in My Flights'
                : 'Save a flight to My Flights to receive updates'
            }
            value={isActive}
            disabled={permission === 'unsupported'}
            onChange={(enabled) => void handleEnabledChange(enabled)}
          />
        </Card>
        <AlertPreferencesCard isActive={isActive} />
        {notificationService.supportsReminders && <ReminderCard isActive={isActive} />}
        {isActive && <TestNotificationButton />}
      </>
    );
  };

  return (
    <Screen
      title="Notifications"
      subtitle="Choose what you hear about"
      maxWidth={NARROW_CONTENT_WIDTH}
      isScrollable
    >
      {renderContent()}
    </Screen>
  );
}
