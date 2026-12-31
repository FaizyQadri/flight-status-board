import { Platform } from 'react-native';

export const SVG_FONT_FAMILY = Platform.select({ web: 'system-ui, sans-serif' });

export const getSvgPressProps = (onPress: (() => void) | undefined): { onPress?: () => void } => {
  if (!onPress) return {};
  const webProps = { onPress: null, onClick: onPress, style: { cursor: 'pointer' } };
  return Platform.OS === 'web' ? (webProps as object) : { onPress };
};
