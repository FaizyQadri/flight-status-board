import { memo, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { G, Path, Rect, Text as SvgText } from 'react-native-svg';

import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import type { ThemeColors } from '@/shared/theme/colors';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { getSvgPressProps, SVG_FONT_FAMILY } from '@/shared/utils/svg';

import { buildSeatMap, SEAT_ROWS, type Seat, type SeatClass } from '../utils/buildSeatMap';

const SEAT_SIZE = 28;
const ROW_HEIGHT = 34;
const TOP_OFFSET = 96;
const VIEW_WIDTH = 280;
const VIEW_HEIGHT = TOP_OFFSET + SEAT_ROWS * ROW_HEIGHT + 32;

const COLUMN_X: Record<string, number> = { A: 26, B: 57, C: 88, D: 164, E: 195, F: 226 };
const COLUMN_LETTERS = Object.keys(COLUMN_X);

const FUSELAGE_PATH = `M10 ${VIEW_HEIGHT - 4} V110 C10 40 90 6 140 6 C190 6 270 40 270 110 V${VIEW_HEIGHT - 4} Z`;

const CLASS_LABELS: Record<SeatClass, string> = {
  business: 'Business',
  extra_legroom: 'Extra legroom',
  economy: 'Economy',
};

const getClassColor = (seatClass: SeatClass, theme: ThemeColors): string => {
  const colors: Record<SeatClass, string> = {
    business: theme.status.boarding.background,
    extra_legroom: theme.status.delayed.background,
    economy: theme.status.on_time.background,
  };
  return colors[seatClass];
};

interface SeatShapeProps {
  seat: Seat;
  isSelected: boolean;
  theme: ThemeColors;
  onSelect: (seat: Seat) => void;
}

const SeatShape = memo(function SeatShape({ seat, isSelected, theme, onSelect }: SeatShapeProps) {
  const x = COLUMN_X[seat.letter] ?? 0;
  const y = TOP_OFFSET + (seat.row - 1) * ROW_HEIGHT;
  const availableColor = getClassColor(seat.seatClass, theme);
  const fill = seat.isOccupied ? theme.border : availableColor;

  return (
    <G
      testID={`seat-${seat.id}`}
      {...getSvgPressProps(seat.isOccupied ? undefined : () => onSelect(seat))}
    >
      <Rect
        x={x}
        y={y}
        width={SEAT_SIZE}
        height={SEAT_SIZE}
        rx={7}
        fill={isSelected ? theme.primary : fill}
        stroke={isSelected ? theme.primary : theme.textMuted}
        strokeWidth={seat.isOccupied ? 0 : 1}
      />
      {seat.isOccupied && (
        <Path
          d={`M${x + 10} ${y + 10} l8 8 M${x + 18} ${y + 10} l-8 8`}
          stroke={theme.textMuted}
          strokeWidth={1.5}
        />
      )}
    </G>
  );
});

function LegendItem({ color, label }: { color: string; label: string }) {
  const { textMuted } = useTheme();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color, borderColor: textMuted }]} />
      <AppText variant="caption" color={textMuted}>
        {label}
      </AppText>
    </View>
  );
}

export function SeatMap({ flightId }: { flightId: string }) {
  const theme = useTheme();
  const seats = useMemo(() => buildSeatMap(flightId), [flightId]);
  const [selected, setSelected] = useState<Seat | null>(null);
  const availableCount = seats.filter((seat) => !seat.isOccupied).length;

  return (
    <Card>
      <View>
        <AppText variant="heading" accessibilityRole="header">
          Seat map
        </AppText>
        <AppText variant="caption" color={theme.textMuted}>
          Illustrative cabin. {availableCount} of {seats.length} seats available.
        </AppText>
      </View>

      <View style={styles.legend}>
        <LegendItem color={getClassColor('business', theme)} label={CLASS_LABELS.business} />
        <LegendItem
          color={getClassColor('extra_legroom', theme)}
          label={CLASS_LABELS.extra_legroom}
        />
        <LegendItem color={getClassColor('economy', theme)} label={CLASS_LABELS.economy} />
        <LegendItem color={theme.border} label="Occupied" />
      </View>

      <View
        accessibilityLiveRegion="polite"
        style={[styles.selection, { backgroundColor: theme.surfaceMuted }]}
      >
        <AppText variant="label">
          {selected
            ? `Seat ${selected.id} · ${CLASS_LABELS[selected.seatClass]}`
            : 'Tap an available seat to view it'}
        </AppText>
      </View>

      <View style={styles.cabin}>
        <Svg style={styles.drawing} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}>
          <Path d={FUSELAGE_PATH} fill={theme.background} stroke={theme.border} strokeWidth={2} />
          {COLUMN_LETTERS.map((letter) => (
            <SvgText
              key={letter}
              x={(COLUMN_X[letter] ?? 0) + SEAT_SIZE / 2}
              y={TOP_OFFSET - 10}
              fontFamily={SVG_FONT_FAMILY}
              fontSize={12}
              fontWeight="700"
              textAnchor="middle"
              fill={theme.textMuted}
            >
              {letter}
            </SvgText>
          ))}
          {Array.from({ length: SEAT_ROWS }, (_, index) => (
            <SvgText
              key={index}
              x={VIEW_WIDTH / 2}
              y={TOP_OFFSET + index * ROW_HEIGHT + 18}
              fontFamily={SVG_FONT_FAMILY}
              fontSize={11}
              textAnchor="middle"
              fill={theme.textMuted}
            >
              {index + 1}
            </SvgText>
          ))}
          {seats.map((seat) => (
            <SeatShape
              key={seat.id}
              seat={seat}
              isSelected={selected?.id === seat.id}
              theme={theme}
              onSelect={setSelected}
            />
          ))}
        </Svg>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 14, height: 14, borderRadius: 4, borderWidth: StyleSheet.hairlineWidth },
  selection: { padding: spacing.md, borderRadius: radius.md },
  cabin: { width: '100%', maxWidth: 320, alignSelf: 'center' },
  drawing: { width: '100%', aspectRatio: VIEW_WIDTH / VIEW_HEIGHT },
});
