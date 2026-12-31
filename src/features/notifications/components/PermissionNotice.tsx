import { Linking, Platform } from 'react-native';

import { Button } from '@/shared/components/Button';
import { Notice } from '@/shared/components/Notice';

import type { PermissionViewState } from '../hooks/useNotificationPermission';

interface PermissionNoticeProps {
  permission: PermissionViewState;
  isEnabled: boolean;
  onRetry: () => void;
  onRequest: () => void;
}

export function PermissionNotice({
  permission,
  isEnabled,
  onRetry,
  onRequest,
}: PermissionNoticeProps) {
  if (permission === 'error') {
    return (
      <>
        <Notice icon="error" message="We couldn't check your notification permission." />
        <Button label="Try again" variant="secondary" onPress={onRetry} />
      </>
    );
  }
  if (permission === 'unsupported') {
    return <Notice icon="bell" message="This browser does not support notifications." />;
  }
  if (permission === 'denied') {
    return (
      <>
        <Notice
          icon="bell"
          message={
            Platform.OS === 'web'
              ? 'Notifications are blocked. Allow them for this site in your browser settings.'
              : 'Notifications are blocked for this app. Allow them in your device settings.'
          }
        />
        {Platform.OS !== 'web' && (
          <Button
            label="Open settings"
            variant="secondary"
            onPress={() => void Linking.openSettings()}
          />
        )}
      </>
    );
  }
  if (permission === 'undetermined' && isEnabled) {
    return (
      <>
        <Notice icon="bell" message="Notifications still need your permission." />
        <Button label="Allow notifications" variant="secondary" onPress={onRequest} />
      </>
    );
  }
  return null;
}
