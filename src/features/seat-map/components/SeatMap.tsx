import { StyleSheet, View } from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';

import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { useTheme } from '@/shared/theme/useTheme';
import { SVG_FONT_FAMILY } from '@/shared/utils/svg';

import type { SeatSelection } from '../hooks/useSeatSelection';
import { SEAT_ROWS } from '../utils/buildSeatMap';
import {
  CABIN_HEIGHT,
  CABIN_SECTIONS,
  CABIN_WIDTH,
  COLUMN_LABEL_Y,
  COLUMN_LETTERS,
  getColumnX,
  getRowY,
  SEAT_SIZE,
} from '../utils/seatLayout';
import { SeatLegend } from './SeatLegend';
import { SeatShape } from './SeatShape';

const FUSELAGE_PATH = `M4 ${CABIN_HEIGHT - 4} V116 C4 44 96 6 150 6 C204 6 296 44 296 116 V${CABIN_HEIGHT - 4} Z`;
const ROWS = Array.from({ length: SEAT_ROWS }, (_, index) => index + 1);

export function SeatMap({ selection }: { selection: SeatSelection }) {
  const theme = useTheme();
  const { seats, activeSeat, savedSeat, toggle } = selection;
  const highlightedSeat = activeSeat ?? savedSeat;
  const availableCount = seats.filter((seat) => !seat.isOccupied).length;
  const labelProps = {
    fontFamily: SVG_FONT_FAMILY,
    textAnchor: 'middle',
    fill: theme.textMuted,
  } as const;

  return (
    <Card>
      <View>
        <AppText variant="heading" accessibilityRole="header">
          Choose your seat
        </AppText>
        <AppText variant="caption" color={theme.textMuted}>
          {`${availableCount} of ${seats.length} seats available. Illustrative cabin, saving a seat does not book it.`}
        </AppText>
      </View>

      <SeatLegend />

      <View style={styles.cabin}>
        <Svg style={styles.drawing} viewBox={`0 0 ${CABIN_WIDTH} ${CABIN_HEIGHT}`}>
          <Path d={FUSELAGE_PATH} fill={theme.background} stroke={theme.border} strokeWidth={2} />
          {COLUMN_LETTERS.map((letter) => (
            <SvgText
              key={letter}
              {...labelProps}
              x={getColumnX(letter) + SEAT_SIZE / 2}
              y={COLUMN_LABEL_Y}
              fontSize={13}
              fontWeight="700"
            >
              {letter}
            </SvgText>
          ))}
          {CABIN_SECTIONS.map(({ label, y }) => (
            <SvgText key={label} {...labelProps} x={CABIN_WIDTH / 2} y={y} fontSize={10}>
              {label}
            </SvgText>
          ))}
          {ROWS.map((row) => (
            <SvgText
              key={row}
              {...labelProps}
              x={CABIN_WIDTH / 2}
              y={getRowY(row) + SEAT_SIZE / 2 + 4}
              fontSize={12}
            >
              {row}
            </SvgText>
          ))}
          {seats.map((seat) => (
            <SeatShape
              key={seat.id}
              seat={seat}
              isActive={highlightedSeat?.id === seat.id}
              isSaved={savedSeat?.id === seat.id}
              theme={theme}
              onPress={toggle}
            />
          ))}
        </Svg>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  cabin: { width: '100%', maxWidth: 360, alignSelf: 'center' },
  drawing: { width: '100%', aspectRatio: CABIN_WIDTH / CABIN_HEIGHT },
});
