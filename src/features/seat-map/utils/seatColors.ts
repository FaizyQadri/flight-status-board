import type { StatusColors, ThemeColors } from '@/shared/theme/colors';

import type { SeatClass } from './buildSeatMap';

export const getSeatColors = (seatClass: SeatClass, { status }: ThemeColors): StatusColors => {
  const colors: Record<SeatClass, StatusColors> = {
    business: status.boarding,
    extra_legroom: status.delayed,
    economy: status.on_time,
  };
  return colors[seatClass];
};
