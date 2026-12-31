import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { useFlightsAutoRefresh } from '@/features/flights/hooks/useFlightsAutoRefresh';
import { useFlightNotifications } from '@/features/notifications/hooks/useFlightNotifications';
import { useTheme } from '@/shared/theme/useTheme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const theme = useTheme();
  const baseTheme = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;

  useFlightNotifications();
  useFlightsAutoRefresh();

  return (
    <ThemeProvider
      value={{
        ...baseTheme,
        colors: {
          ...baseTheme.colors,
          primary: theme.primary,
          background: theme.background,
          card: theme.surface,
          text: theme.text,
          border: theme.border,
        },
      }}
    >
      <Stack screenOptions={{ headerShown: false, statusBarStyle: 'light' }} />
    </ThemeProvider>
  );
}
