import type { Flight } from '@/features/flights/types';

import { TERMINALS, type Terminal, type TerminalId } from '../data/terminals';

export const getTerminalForGate = (gate: string): Terminal | undefined =>
  TERMINALS.find(({ concourses }) => concourses.includes(gate.charAt(0)));

export const isTerminalId = (value: unknown): value is TerminalId =>
  TERMINALS.some(({ id }) => id === value);

export const getActiveTerminalFlights = (
  flights: readonly Flight[],
  terminalId: TerminalId,
): Flight[] =>
  flights.filter(
    ({ gate, status }) =>
      status !== 'landed' &&
      status !== 'departed' &&
      status !== 'cancelled' &&
      getTerminalForGate(gate)?.id === terminalId,
  );
