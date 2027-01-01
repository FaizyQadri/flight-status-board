import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { AppText } from './AppText';

export interface ScreenHeaderProps {
  title: string;
  subtitle: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function ScreenHeader({ title, subtitle, leading, trailing }: ScreenHeaderProps) {
  const theme = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: theme.header, paddingTop: top }}>
      <View style={styles.content}>
        {leading}
        <View style={styles.titles}>
          <AppText
            variant="title"
            maxFontSizeMultiplier={1.5}
            color={theme.onHeader}
            accessibilityRole="header"
          >
            {title}
          </AppText>
          <AppText variant="caption" color={theme.onHeaderMuted}>
            {subtitle}
          </AppText>
        </View>
        {trailing}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  titles: { flex: 1, gap: spacing.xs },
});
