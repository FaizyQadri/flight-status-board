import { render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { FlightStatusBadge } from '@/features/flights/components/FlightStatusBadge';
import { FLIGHT_STATUSES, type FlightStatus } from '@/features/flights/types';

interface Expectation {
  label: string;
  light: { text: string; background: string };
  dark: { text: string; background: string };
}

const EXPECTATIONS: Record<FlightStatus, Expectation> = {
  on_time: {
    label: 'On time',
    light: { text: '#0B6239', background: '#DAF4E5' },
    dark: { text: '#86E3B0', background: '#12402A' },
  },
  delayed: {
    label: 'Delayed',
    light: { text: '#7A4300', background: '#FFEFD1' },
    dark: { text: '#FFD08A', background: '#46300D' },
  },
  cancelled: {
    label: 'Cancelled',
    light: { text: '#A31919', background: '#FDE3E1' },
    dark: { text: '#FFB1AB', background: '#4F1C1C' },
  },
  boarding: {
    label: 'Boarding',
    light: { text: '#124A97', background: '#DCE9FF' },
    dark: { text: '#A9CCFF', background: '#173D70' },
  },
  departed: {
    label: 'Departed',
    light: { text: '#5B4A8A', background: '#E9E4F7' },
    dark: { text: '#CDBFF5', background: '#382E57' },
  },
  landed: {
    label: 'Landed',
    light: { text: '#46546A', background: '#E5EAF1' },
    dark: { text: '#C3CFDD', background: '#2C3E52' },
  },
};

const SCHEMES = ['light', 'dark'] as const;

const CASES = SCHEMES.flatMap((scheme) => FLIGHT_STATUSES.map((status) => ({ scheme, status })));

describe('FlightStatusBadge', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each(CASES)('renders the $status label and colours in $scheme mode', async (testCase) => {
    const { scheme, status } = testCase;
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);

    await render(<FlightStatusBadge status={status} />);

    const expected = EXPECTATIONS[status];
    expect(screen.getByText(expected.label)).toHaveStyle({ color: expected[scheme].text });
    expect(screen.getByTestId('flight-status-badge')).toHaveStyle({
      backgroundColor: expected[scheme].background,
    });
  });

  it('uses a distinct colour for every status', () => {
    const backgrounds = FLIGHT_STATUSES.map((status) => EXPECTATIONS[status].light.background);
    expect(new Set(backgrounds).size).toBe(FLIGHT_STATUSES.length);
  });
});
