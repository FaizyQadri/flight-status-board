import { Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';

import { useWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { Icon, type IconName } from '@/shared/components/Icon';
import { useIsWideLayout } from '@/shared/hooks/useIsWideLayout';
import { useTheme } from '@/shared/theme/useTheme';

const WEB_TAB_BAR_HEIGHT = 60;
const SIDE_RAIL_WIDTH = 96;

const createTabIcon = (name: IconName) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Icon name={name} color={color} size={size} />;
  };

const boardIcon = createTabIcon('board');
const watchlistIcon = createTabIcon('star');
const mapIcon = createTabIcon('map');
const alertsIcon = createTabIcon('bell');

export default function TabsLayout() {
  const theme = useTheme();
  const isWide = useIsWideLayout();
  const watchedCount = useWatchlistStore((state) => state.watchedIds.length);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: isWide ? 'left' : 'bottom',
        tabBarVariant: isWide ? 'material' : 'uikit',
        tabBarLabelPosition: 'below-icon',
        tabBarActiveBackgroundColor: isWide ? theme.primaryMuted : undefined,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: [
          { backgroundColor: theme.surface, borderColor: theme.border },
          isWide && { width: SIDE_RAIL_WIDTH },
          Platform.OS === 'web' && !isWide && { height: WEB_TAB_BAR_HEIGHT },
        ],
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Board', tabBarIcon: boardIcon }} />
      <Tabs.Screen
        name="my-flights"
        options={{
          title: 'My Flights',
          tabBarIcon: watchlistIcon,
          tabBarBadge: watchedCount > 0 ? watchedCount : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.primary, color: theme.onPrimary },
        }}
      />
      <Tabs.Screen name="airport" options={{ title: 'Airport', tabBarIcon: mapIcon }} />
      <Tabs.Screen name="notifications" options={{ title: 'Alerts', tabBarIcon: alertsIcon }} />
    </Tabs>
  );
}
