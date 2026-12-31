import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const ICONS = {
  board: { ios: 'airplane', android: 'flight', web: 'flight' },
  star: { ios: 'star', android: 'star', web: 'star' },
  map: { ios: 'map', android: 'map', web: 'map' },
  bell: { ios: 'bell', android: 'notifications', web: 'notifications' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  clear: { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  offline: { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' },
  error: { ios: 'exclamationmark.triangle', android: 'error', web: 'error' },
  arrow: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
} satisfies Record<string, SymbolViewProps['name']>;

const FILLED_STAR_PATH =
  'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';

export type IconName = keyof typeof ICONS | 'starFilled';

interface IconProps {
  name: IconName;
  color: ColorValue;
  size?: number;
}

export function Icon({ name, color, size = 20 }: IconProps) {
  if (name === 'starFilled') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={FILLED_STAR_PATH} fill={color} />
      </Svg>
    );
  }
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color}
      style={{ width: size, height: size }}
    />
  );
}
