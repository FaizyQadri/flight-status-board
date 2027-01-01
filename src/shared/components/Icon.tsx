import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Armchair from 'lucide-react-native/icons/armchair';
import Bell from 'lucide-react-native/icons/bell';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleX from 'lucide-react-native/icons/circle-x';
import Info from 'lucide-react-native/icons/info';
import Map from 'lucide-react-native/icons/map';
import Plane from 'lucide-react-native/icons/plane';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import Search from 'lucide-react-native/icons/search';
import Star from 'lucide-react-native/icons/star';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import WifiOff from 'lucide-react-native/icons/wifi-off';
import X from 'lucide-react-native/icons/x';
import type { ColorValue } from 'react-native';

const ICONS = {
  back: ArrowLeft,
  bell: Bell,
  chevron: ChevronRight,
  clear: CircleX,
  close: X,
  error: TriangleAlert,
  info: Info,
  map: Map,
  offline: WifiOff,
  plane: Plane,
  refresh: RefreshCw,
  search: Search,
  seat: Armchair,
  star: Star,
};

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  color: ColorValue;
  size?: number;
  isFilled?: boolean;
}

export function Icon({ name, color, size = 20, isFilled = false }: IconProps) {
  const Glyph = ICONS[name];
  return <Glyph color={color as string} size={size} fill={isFilled ? (color as string) : 'none'} />;
}
