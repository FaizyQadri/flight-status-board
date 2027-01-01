import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/shared/components/Icon';
import { PressableScale } from '@/shared/components/PressableScale';
import { duration, springs } from '@/shared/theme/motion';
import { MIN_TOUCH_SIZE, radius } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { useIsWatched, useWatchlistStore } from '../store/watchlistStore';

export function WatchButton({ flightKey, flightId }: { flightKey: string; flightId: string }) {
  const theme = useTheme();
  const isWatched = useIsWatched(flightKey);
  const toggle = useWatchlistStore((state) => state.toggle);
  const starScale = useSharedValue(1);
  const starStyle = useAnimatedStyle(() => ({ transform: [{ scale: starScale.get() }] }));

  const handlePress = () => {
    if (!isWatched) {
      starScale.set(
        withSequence(withTiming(1.35, { duration: duration.fast }), withSpring(1, springs.pop)),
      );
    }
    toggle(flightKey);
  };

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={
        isWatched ? `Remove ${flightId} from My Flights` : `Add ${flightId} to My Flights`
      }
      accessibilityState={{ selected: isWatched }}
      aria-pressed={isWatched}
      activeScale={0.9}
      onPress={handlePress}
      style={styles.button}
    >
      <Animated.View style={starStyle}>
        <Icon
          name="star"
          color={isWatched ? theme.star : theme.textMuted}
          size={22}
          isFilled={isWatched}
        />
      </Animated.View>
    </PressableScale>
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
