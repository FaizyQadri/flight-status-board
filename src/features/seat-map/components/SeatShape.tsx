import { memo } from 'react';
import { G, Path, Rect, Text as SvgText } from 'react-native-svg';

import type { ThemeColors } from '@/shared/theme/colors';
import { getSvgOptionProps, SVG_FONT_FAMILY } from '@/shared/utils/svg';

import type { Seat } from '../utils/buildSeatMap';
import { getSeatColors } from '../utils/seatColors';
import { describeSeat } from '../utils/seatLabels';
import { getSeatOrigin, SEAT_SIZE } from '../utils/seatLayout';

const CROSS_INSET = 12;
const CROSS_SIZE = SEAT_SIZE - CROSS_INSET * 2;

interface SeatShapeProps {
  seat: Seat;
  isActive: boolean;
  isSaved: boolean;
  theme: ThemeColors;
  onPress: (seat: Seat) => void;
}

export const SeatShape = memo(function SeatShape({
  seat,
  isActive,
  isSaved,
  theme,
  onPress,
}: SeatShapeProps) {
  const { x, y } = getSeatOrigin(seat);

  if (seat.isOccupied) {
    const left = x + CROSS_INSET;
    const top = y + CROSS_INSET;
    return (
      <G testID={`seat-${seat.id}`}>
        <Rect x={x} y={y} width={SEAT_SIZE} height={SEAT_SIZE} rx={8} fill={theme.surfaceMuted} />
        <Path
          d={`M${left} ${top} l${CROSS_SIZE} ${CROSS_SIZE} m0 ${-CROSS_SIZE} l${-CROSS_SIZE} ${CROSS_SIZE}`}
          stroke={theme.textMuted}
          strokeWidth={1.5}
        />
      </G>
    );
  }

  const classColors = getSeatColors(seat.seatClass, theme);
  const isHighlighted = isActive || isSaved;
  const fill = isActive ? theme.primary : isSaved ? theme.primaryMuted : classColors.background;
  const textColor = isActive ? theme.onPrimary : isSaved ? theme.primary : classColors.foreground;

  return (
    <G
      testID={`seat-${seat.id}`}
      {...getSvgOptionProps({
        label: `Seat ${seat.id}, ${describeSeat(seat)}${isSaved ? ', your seat' : ''}`,
        isSelected: isActive,
        onPress: () => onPress(seat),
      })}
    >
      <Rect
        x={x}
        y={y}
        width={SEAT_SIZE}
        height={SEAT_SIZE}
        rx={8}
        fill={fill}
        stroke={isHighlighted ? theme.primary : classColors.foreground}
        strokeWidth={isHighlighted ? 2 : 1}
      />
      <SvgText
        x={x + SEAT_SIZE / 2}
        y={y + SEAT_SIZE / 2 + 4}
        fontFamily={SVG_FONT_FAMILY}
        fontSize={11}
        fontWeight="700"
        textAnchor="middle"
        fill={textColor}
      >
        {seat.id}
      </SvgText>
    </G>
  );
});
