import { useWindowDimensions } from 'react-native';

import { TWO_COLUMN_BREAKPOINT } from '@/shared/config/constants';

export const useIsWideLayout = (): boolean => useWindowDimensions().width >= TWO_COLUMN_BREAKPOINT;
