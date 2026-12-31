import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/shared/components/Icon';
import { MIN_TOUCH_SIZE, radius } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { useIsWatched, useWatchlistStore } from '../store/watchlistStore';

export function WatchButton({ flightId }: { flightId: string }) {
  const theme = useTheme();
  const isWatched = useIsWatched(flightId);
  const toggle = useWatchlistStore((state) => state.toggle);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isWatched ? `Remove ${flightId} from My Flights` : `Add ${flightId} to My Flights`
      }
      accessibilityState={{ selected: isWatched }}
      aria-pressed={isWatched}
      onPress={() => toggle(flightId)}
      style={[styles.button, isWatched && { backgroundColor: theme.primaryMuted }]}
    >
      <Icon
        name={isWatched ? 'starFilled' : 'star'}
        color={isWatched ? theme.star : theme.textMuted}
        size={22}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
});
