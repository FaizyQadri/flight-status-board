import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Button } from '@/shared/components/Button';
import { useTheme } from '@/shared/theme/useTheme';

import { notificationService } from '../services/notificationService';

const RESULT_MESSAGES = {
  sent: 'Test notification sent.',
  failed: 'The test notification could not be sent. Please try again.',
} as const;

export function TestNotificationButton() {
  const { textMuted } = useTheme();
  const [result, setResult] = useState<keyof typeof RESULT_MESSAGES | null>(null);

  const sendTest = async () => {
    try {
      await notificationService.notify({
        flightId: 'FZ101',
        title: 'Notifications are on',
        body: 'We will let you know when your saved flights change.',
      });
      setResult('sent');
    } catch {
      setResult('failed');
    }
  };

  return (
    <>
      <Button
        label="Send a test notification"
        variant="secondary"
        icon="bell"
        onPress={() => void sendTest()}
      />
      {result && (
        <AppText variant="caption" color={textMuted} style={styles.result}>
          {RESULT_MESSAGES[result]}
        </AppText>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  result: { textAlign: 'center' },
});
