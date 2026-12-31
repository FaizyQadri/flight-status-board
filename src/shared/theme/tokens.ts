import { Platform } from 'react-native';

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const MIN_TOUCH_SIZE = 44;

export const monospace = Platform.select({
  ios: 'Menlo',
  default: 'monospace',
  web: 'ui-monospace, Menlo, Consolas, monospace',
});
