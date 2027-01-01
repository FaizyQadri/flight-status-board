import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { useTheme } from '@/shared/theme/useTheme';

import { usePreferencesStore } from '../store/preferencesStore';
import type { AlertType } from '../types';
import { PreferenceSwitch } from './PreferenceSwitch';

const ALERT_OPTIONS: readonly { type: AlertType; label: string; description: string }[] = [
  { type: 'delayed', label: 'Delays', description: 'When a flight is running late' },
  { type: 'cancelled', label: 'Cancellations', description: 'When a flight is cancelled' },
  { type: 'boarding', label: 'Boarding', description: 'When boarding starts' },
  { type: 'gate_change', label: 'Gate changes', description: 'When a flight moves gate' },
  { type: 'landed', label: 'Landings', description: 'When a flight has landed' },
];

export function AlertPreferencesCard({ isActive }: { isActive: boolean }) {
  const { textMuted } = useTheme();
  const alerts = usePreferencesStore((state) => state.preferences.alerts);
  const setAlert = usePreferencesStore((state) => state.setAlert);
  return (
    <Card>
      <AppText variant="heading" accessibilityRole="header">
        Notify me about
      </AppText>
      {ALERT_OPTIONS.map(({ type, label, description }) => (
        <PreferenceSwitch
          key={type}
          label={label}
          description={description}
          value={alerts[type]}
          disabled={!isActive}
          onChange={(enabled) => setAlert(type, enabled)}
        />
      ))}
      <AppText variant="caption" color={textMuted}>
        Status alerts are sent while the app is running.
      </AppText>
    </Card>
  );
}
