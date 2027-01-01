import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { useTheme } from '@/shared/theme/useTheme';

export function SeatsClosedCard({ reason }: { reason: string }) {
  const { textMuted } = useTheme();
  return (
    <Card>
      <AppText variant="heading" accessibilityRole="header">
        Seat selection is closed
      </AppText>
      <AppText color={textMuted}>{reason}</AppText>
    </Card>
  );
}
