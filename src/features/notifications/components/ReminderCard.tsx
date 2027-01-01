import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { useTheme } from '@/shared/theme/useTheme';

import { usePreferencesStore } from '../store/preferencesStore';
import { REMINDER_LEAD_OPTIONS, type ReminderLeadMinutes } from '../types';

const formatLead = (minutes: ReminderLeadMinutes): string => {
  if (minutes === 0) return 'Off';
  return minutes < 60 ? `${minutes}m` : `${minutes / 60}h`;
};

const REMINDER_OPTIONS = REMINDER_LEAD_OPTIONS.map((value) => ({
  value,
  label: formatLead(value),
}));

export function ReminderCard({ isActive }: { isActive: boolean }) {
  const { textMuted } = useTheme();
  const lead = usePreferencesStore((state) => state.preferences.reminderLeadMinutes);
  const setReminderLead = usePreferencesStore((state) => state.setReminderLead);
  return (
    <Card
      pointerEvents={isActive ? 'auto' : 'none'}
      aria-disabled={!isActive}
      style={!isActive && styles.disabled}
    >
      <View>
        <AppText variant="heading" accessibilityRole="header">
          Flight reminder
        </AppText>
        <AppText variant="caption" color={textMuted}>
          Before the scheduled time, even if the app is closed
        </AppText>
      </View>
      <SegmentedControl
        label="Reminder time"
        options={REMINDER_OPTIONS}
        value={lead}
        onChange={setReminderLead}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.5 },
});
