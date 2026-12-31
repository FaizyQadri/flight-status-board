import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type ThemeColors } from './colors';

export const useTheme = (): ThemeColors => (useColorScheme() === 'dark' ? darkColors : lightColors);
