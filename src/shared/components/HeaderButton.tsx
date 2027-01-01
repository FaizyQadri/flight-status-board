import type { ComponentProps } from 'react';

import { useTheme } from '@/shared/theme/useTheme';

import { IconButton } from './IconButton';

type HeaderButtonProps = Omit<ComponentProps<typeof IconButton>, 'color' | 'backgroundColor'>;

export function HeaderButton(props: HeaderButtonProps) {
  const { onHeader, headerButton } = useTheme();
  return <IconButton {...props} color={onHeader} backgroundColor={headerButton} />;
}
