import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';

import { useTheme } from '@/shared/theme/useTheme';
import { getSvgOptionProps, SVG_FONT_FAMILY } from '@/shared/utils/svg';

import { CONCOURSES, TERMINALS, type TerminalId } from '../data/terminals';

const RUNWAYS = [86, 176];

interface AirportMapProps {
  selectedId: TerminalId;
  onSelect: (id: TerminalId) => void;
}

export function AirportMap({ selectedId, onSelect }: AirportMapProps) {
  const theme = useTheme();
  return (
    <View style={styles.container}>
      <Svg style={styles.drawing} viewBox="0 0 360 260">
        <Rect width={360} height={260} rx={16} fill={theme.surfaceMuted} />

        {RUNWAYS.map((y) => (
          <G key={y}>
            <Rect x={16} y={y} width={328} height={16} rx={3} fill={theme.textMuted} />
            <Line
              x1={28}
              x2={332}
              y1={y + 8}
              y2={y + 8}
              stroke={theme.surface}
              strokeWidth={1.5}
              strokeDasharray="12 8"
            />
          </G>
        ))}

        {CONCOURSES.map((concourse) => {
          const isSelected = concourse.terminalId === selectedId;
          return (
            <G
              key={concourse.id}
              {...getSvgOptionProps({
                label: `Concourse ${concourse.id}`,
                isSelected,
                onPress: () => onSelect(concourse.terminalId),
              })}
            >
              <Rect
                x={concourse.x}
                y={concourse.y}
                width={concourse.width}
                height={concourse.height}
                rx={6}
                fill={isSelected ? theme.primary : theme.surface}
                stroke={theme.primary}
                strokeWidth={1.5}
              />
              <SvgText
                x={concourse.x + concourse.width / 2}
                y={concourse.y + concourse.height / 2 + 4}
                fontFamily={SVG_FONT_FAMILY}
                fontSize={12}
                fontWeight="700"
                textAnchor="middle"
                fill={isSelected ? theme.onPrimary : theme.text}
              >
                {concourse.id}
              </SvgText>
            </G>
          );
        })}

        {TERMINALS.map(({ id, name, marker }) => {
          const isSelected = id === selectedId;
          return (
            <G
              key={id}
              testID={`terminal-marker-${id}`}
              {...getSvgOptionProps({ label: name, isSelected, onPress: () => onSelect(id) })}
            >
              <Circle
                cx={marker.x}
                cy={marker.y}
                r={18}
                fill={isSelected ? theme.star : theme.header}
                stroke={theme.surface}
                strokeWidth={3}
              />
              <SvgText
                x={marker.x}
                y={marker.y + 4}
                fontFamily={SVG_FONT_FAMILY}
                fontSize={12}
                fontWeight="700"
                textAnchor="middle"
                fill={isSelected ? theme.surface : theme.onHeader}
              >
                {id}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  drawing: { width: '100%', aspectRatio: 360 / 260 },
});
