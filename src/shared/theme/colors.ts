import type { FlightStatus } from '@/features/flights/types';

export interface StatusColors {
  foreground: string;
  background: string;
}

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  shadow: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primaryMuted: string;
  header: string;
  headerButton: string;
  onHeader: string;
  onHeaderMuted: string;
  star: string;
  warning: StatusColors;
  status: Record<FlightStatus, StatusColors>;
}

export const lightColors: ThemeColors = {
  background: '#F3F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#E8EEF5',
  border: '#D8E0EA',
  shadow: 'rgba(15, 30, 46, 0.06)',
  text: '#0F1E2E',
  textMuted: '#55657A',
  primary: '#1B5FA7',
  onPrimary: '#FFFFFF',
  primaryMuted: '#DCE9F7',
  header: '#0B2A4A',
  headerButton: 'rgba(255, 255, 255, 0.12)',
  onHeader: '#FFFFFF',
  onHeaderMuted: '#A9C1DB',
  star: '#B45F06',
  warning: { foreground: '#7A4300', background: '#FFEFD1' },
  status: {
    on_time: { foreground: '#0B6239', background: '#DAF4E5' },
    delayed: { foreground: '#7A4300', background: '#FFEFD1' },
    cancelled: { foreground: '#A31919', background: '#FDE3E1' },
    boarding: { foreground: '#124A97', background: '#DCE9FF' },
    departed: { foreground: '#5B4A8A', background: '#E9E4F7' },
    landed: { foreground: '#46546A', background: '#E5EAF1' },
  },
};

export const darkColors: ThemeColors = {
  background: '#0A1420',
  surface: '#132233',
  surfaceMuted: '#1D3044',
  border: '#26394E',
  shadow: 'rgba(0, 0, 0, 0)',
  text: '#F1F5FA',
  textMuted: '#9DB0C5',
  primary: '#6CB0F5',
  onPrimary: '#071725',
  primaryMuted: '#1B3A59',
  header: '#0B2A4A',
  headerButton: 'rgba(255, 255, 255, 0.12)',
  onHeader: '#FFFFFF',
  onHeaderMuted: '#A9C1DB',
  star: '#FFC24B',
  warning: { foreground: '#FFD08A', background: '#46300D' },
  status: {
    on_time: { foreground: '#86E3B0', background: '#12402A' },
    delayed: { foreground: '#FFD08A', background: '#46300D' },
    cancelled: { foreground: '#FFB1AB', background: '#4F1C1C' },
    boarding: { foreground: '#A9CCFF', background: '#173D70' },
    departed: { foreground: '#CDBFF5', background: '#382E57' },
    landed: { foreground: '#C3CFDD', background: '#2C3E52' },
  },
};
