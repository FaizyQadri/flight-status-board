import { Platform } from 'react-native';

export const SVG_FONT_FAMILY = Platform.select({ web: 'system-ui, sans-serif' });

interface SvgOption {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

interface SvgOptionProps {
  onPress?: () => void;
}

const getWebProps = ({ label, isSelected, onPress }: SvgOption): object => ({
  role: 'radio',
  tabIndex: 0,
  'aria-label': label,
  'aria-checked': isSelected,
  onPress: null,
  onClick: onPress,
  onKeyDown: (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onPress();
  },
  style: { cursor: 'pointer' },
});

const getNativeProps = ({ label, isSelected, onPress }: SvgOption): object => ({
  accessible: true,
  accessibilityRole: 'button',
  accessibilityLabel: isSelected ? `${label}, selected` : label,
  onPress,
});

export const getSvgOptionProps = (options: SvgOption): SvgOptionProps =>
  Platform.OS === 'web' ? getWebProps(options) : getNativeProps(options);
